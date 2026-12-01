import type { Env } from "../types";
import { SyncTokenInvalidoError } from "../types";

// Cliente de Google Calendar via service account, sobre fetch nativo del runtime Workers.
// `googleapis` (SDK oficial de Node) no es compatible con el runtime Workers — de ahi la
// implementacion manual de OAuth2 JWT-bearer y de las llamadas REST.
//
// Regla de contencion (design doc Seccion 12.4): motivo_nota JAMAS debe poder llegar a la
// descripcion de un evento de Calendar. CalendarEventInput no expone un campo libre para eso.

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const CALENDAR_API = "https://www.googleapis.com/calendar/v3";
const SCOPE = "https://www.googleapis.com/auth/calendar";
const TOKEN_KV_KEY = "google-calendar-access-token";

export interface CalendarEventInput {
  summary: string;
  startISO: string;
  endISO: string;
  timeZone: string;
  attendeeEmail?: string;
}

export interface BusyInterval {
  start: string;
  end: string;
}

function base64UrlEncode(data: ArrayBuffer | string): string {
  const bytes =
    typeof data === "string" ? new TextEncoder().encode(data) : new Uint8Array(data);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function pemToArrayBuffer(pem: string): ArrayBuffer {
  const normalized = pem
    .replace(/-----BEGIN PRIVATE KEY-----/, "")
    .replace(/-----END PRIVATE KEY-----/, "")
    .replace(/\s+/g, "");
  const binary = atob(normalized);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

async function signJwt(clientEmail: string, privateKeyPem: string): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: "RS256", typ: "JWT" };
  const claims = {
    iss: clientEmail,
    scope: SCOPE,
    aud: TOKEN_URL,
    iat: now,
    exp: now + 3600,
  };
  const unsigned = `${base64UrlEncode(JSON.stringify(header))}.${base64UrlEncode(
    JSON.stringify(claims)
  )}`;

  const key = await crypto.subtle.importKey(
    "pkcs8",
    pemToArrayBuffer(privateKeyPem),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    key,
    new TextEncoder().encode(unsigned)
  );
  return `${unsigned}.${base64UrlEncode(signature)}`;
}

async function getAccessToken(env: Env): Promise<string> {
  const cached = await env.APPTS_KV.get(TOKEN_KV_KEY);
  if (cached) return cached;

  const serviceAccount = JSON.parse(env.GOOGLE_SERVICE_ACCOUNT_JSON) as {
    client_email: string;
    private_key: string;
  };
  const assertion = await signJwt(serviceAccount.client_email, serviceAccount.private_key);

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });
  if (!res.ok) {
    throw new Error(`No se pudo obtener token de Google: ${res.status} ${await res.text()}`);
  }
  const data = (await res.json()) as { access_token: string; expires_in: number };

  // Cache con margen de 60s antes de expirar, para no firmar un JWT en cada llamada.
  await env.APPTS_KV.put(TOKEN_KV_KEY, data.access_token, {
    expirationTtl: Math.max(60, data.expires_in - 60),
  });
  return data.access_token;
}

async function calendarFetch(
  env: Env,
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const token = await getAccessToken(env);
  return fetch(`${CALENDAR_API}${path}`, {
    ...init,
    headers: {
      ...(init.headers ?? {}),
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });
}

export async function freebusy(
  env: Env,
  calendarId: string,
  timeMinISO: string,
  timeMaxISO: string
): Promise<BusyInterval[]> {
  const res = await calendarFetch(env, "/freeBusy", {
    method: "POST",
    body: JSON.stringify({
      timeMin: timeMinISO,
      timeMax: timeMaxISO,
      items: [{ id: calendarId }],
    }),
  });
  if (!res.ok) {
    throw new Error(`freeBusy fallo: ${res.status} ${await res.text()}`);
  }
  const data = (await res.json()) as {
    calendars: Record<string, { busy: BusyInterval[] }>;
  };
  return data.calendars[calendarId]?.busy ?? [];
}

export async function createEvent(
  env: Env,
  calendarId: string,
  event: CalendarEventInput
): Promise<{ id: string }> {
  const res = await calendarFetch(env, `/calendars/${encodeURIComponent(calendarId)}/events`, {
    method: "POST",
    body: JSON.stringify({
      summary: event.summary,
      start: { dateTime: event.startISO, timeZone: event.timeZone },
      end: { dateTime: event.endISO, timeZone: event.timeZone },
      attendees: event.attendeeEmail ? [{ email: event.attendeeEmail }] : undefined,
    }),
  });
  if (!res.ok) {
    throw new Error(`createEvent fallo: ${res.status} ${await res.text()}`);
  }
  const data = (await res.json()) as { id: string };
  return { id: data.id };
}

export async function listEventsSince(
  env: Env,
  calendarId: string,
  syncToken?: string
): Promise<{ events: { id: string; status: string }[]; nextSyncToken: string }> {
  const events: { id: string; status: string }[] = [];
  let pageToken: string | undefined;
  let nextSyncToken: string | undefined;

  do {
    const params = new URLSearchParams();
    if (syncToken) {
      params.set("syncToken", syncToken);
    } else {
      params.set("timeMin", new Date().toISOString());
    }
    if (pageToken) params.set("pageToken", pageToken);

    const res = await calendarFetch(
      env,
      `/calendars/${encodeURIComponent(calendarId)}/events?${params.toString()}`
    );
    if (res.status === 410) {
      throw new SyncTokenInvalidoError();
    }
    if (!res.ok) {
      throw new Error(`listEventsSince fallo: ${res.status} ${await res.text()}`);
    }
    const data = (await res.json()) as {
      items?: { id: string; status: string }[];
      nextPageToken?: string;
      nextSyncToken?: string;
    };
    events.push(...(data.items ?? []));
    pageToken = data.nextPageToken;
    if (data.nextSyncToken) nextSyncToken = data.nextSyncToken;
  } while (pageToken);

  if (!nextSyncToken) {
    throw new Error("listEventsSince: la respuesta final de Calendar no trajo nextSyncToken");
  }
  return { events, nextSyncToken };
}

export async function updateEvent(
  env: Env,
  calendarId: string,
  eventId: string,
  patch: Partial<CalendarEventInput>
): Promise<void> {
  const body: Record<string, unknown> = {};
  if (patch.summary) body.summary = patch.summary;
  if (patch.startISO) body.start = { dateTime: patch.startISO, timeZone: patch.timeZone };
  if (patch.endISO) body.end = { dateTime: patch.endISO, timeZone: patch.timeZone };

  const res = await calendarFetch(
    env,
    `/calendars/${encodeURIComponent(calendarId)}/events/${encodeURIComponent(eventId)}`,
    { method: "PATCH", body: JSON.stringify(body) }
  );
  if (!res.ok) {
    throw new Error(`updateEvent fallo: ${res.status} ${await res.text()}`);
  }
}

export async function deleteEvent(
  env: Env,
  calendarId: string,
  eventId: string
): Promise<void> {
  const res = await calendarFetch(
    env,
    `/calendars/${encodeURIComponent(calendarId)}/events/${encodeURIComponent(eventId)}`,
    { method: "DELETE" }
  );
  // 410 Gone = ya estaba borrado; tratarlo como exito idempotente.
  if (!res.ok && res.status !== 410) {
    throw new Error(`deleteEvent fallo: ${res.status} ${await res.text()}`);
  }
}
