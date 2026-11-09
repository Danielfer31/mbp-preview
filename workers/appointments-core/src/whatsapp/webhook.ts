import type { Env } from "../types";
import type { IncomingWhatsAppMessage } from "./fsm";
import { procesarMensaje } from "./fsm";
import * as client from "./client";
import { estaPausado, parseEcho, pausar } from "./handoff";

interface MetaPayload {
  entry?: Array<{
    changes?: Array<{
      value?: {
        messages?: Array<{
          from?: string;
          id?: string;
          type?: string;
          text?: { body?: string };
        }>;
      };
    }>;
  }>;
}

function hex(bytes: ArrayBuffer): string {
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function digestSignature(body: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  return `sha256=${hex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body)))}`;
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let index = 0; index < a.length; index += 1) {
    difference |= a.charCodeAt(index) ^ b.charCodeAt(index);
  }
  return difference === 0;
}

async function sha256(value: string): Promise<string> {
  return hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
}

function extractMessage(payload: MetaPayload):
  | { waId: string; message: IncomingWhatsAppMessage }
  | undefined {
  const raw = payload.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
  if (!raw?.from || !raw.id || !raw.type) return undefined;
  return {
    waId: raw.from,
    message: { id: raw.id, type: raw.type, text: raw.text?.body },
  };
}

export async function webhook(request: Request, env: Env): Promise<Response> {
  if (request.method !== "POST") return new Response(null, { status: 405 });
  const provided = request.headers.get("X-Hub-Signature-256");
  if (!provided) return new Response(null, { status: 401 });

  const rawBody = await request.text();
  const expected = await digestSignature(rawBody, env.WHATSAPP_APP_SECRET);
  if (!constantTimeEqual(provided, expected)) return new Response(null, { status: 401 });

  let payload: MetaPayload;
  try {
    payload = JSON.parse(rawBody) as MetaPayload;
  } catch {
    return new Response(null, { status: 400 });
  }
  const echo = parseEcho(payload);
  if (echo) {
    await pausar(env, echo.to, new Date());
    return new Response(null, { status: 200 });
  }
  const extracted = extractMessage(payload);
  if (!extracted) return new Response(null, { status: 200 });

  const dedupeKey = `dedupe:whatsapp:${await sha256(extracted.message.id)}`;
  if (await env.APPTS_KV.get(dedupeKey)) return new Response(null, { status: 200 });
  await env.APPTS_KV.put(dedupeKey, "1", { expirationTtl: 48 * 60 * 60 });

  if (await estaPausado(env, extracted.waId, new Date())) return new Response(null, { status: 200 });

  const outbound = await procesarMensaje(env, extracted.waId, extracted.message);
  for (const message of outbound) {
    await client.sendWhatsAppMessage(env, message.to, message.text);
  }
  return new Response(null, { status: 200 });
}
