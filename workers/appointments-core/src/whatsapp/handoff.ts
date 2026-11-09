// Pausa del bot por chat. Cuando la secretaria escribe desde la app del consultorio (eco de la
// coexistencia, campo smb_message_echoes) o el paciente pide hablar con una persona, el bot deja
// de responder en ese chat durante 12 horas. La clave usa el hash del numero, nunca el numero.
import type { Env } from "../types";

const PAUSA_MS = 12 * 60 * 60 * 1000;
const PAUSA_TTL_SEGUNDOS = 12 * 60 * 60;

async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function clave(waId: string): Promise<string> {
  return `pausa:${await sha256(waId)}`;
}

export async function pausar(env: Env, waId: string, now: Date): Promise<void> {
  await env.APPTS_KV.put(await clave(waId), new Date(now.getTime() + PAUSA_MS).toISOString(), {
    expirationTtl: PAUSA_TTL_SEGUNDOS,
  });
}

export async function estaPausado(env: Env, waId: string, now: Date): Promise<boolean> {
  const hasta = await env.APPTS_KV.get(await clave(waId));
  return hasta !== null && Date.parse(hasta) > now.getTime();
}

// Lee un evento de eco de la coexistencia. Devuelve null ante cualquier forma desconocida.
export function parseEcho(payload: unknown): { to: string } | null {
  if (typeof payload !== "object" || payload === null) return null;
  const entradas = (payload as { entry?: unknown }).entry;
  if (!Array.isArray(entradas)) return null;
  for (const entrada of entradas) {
    const cambios = (entrada as { changes?: unknown } | null)?.changes;
    if (!Array.isArray(cambios)) continue;
    for (const cambio of cambios) {
      const campo = cambio as { field?: unknown; value?: { message_echoes?: unknown } } | null;
      if (campo?.field !== "smb_message_echoes") continue;
      const ecos = campo.value?.message_echoes;
      if (!Array.isArray(ecos)) continue;
      for (const eco of ecos) {
        const to = (eco as { to?: unknown } | null)?.to;
        if (typeof to === "string" && /^\d{6,20}$/.test(to)) return { to };
      }
    }
  }
  return null;
}

export function pideHumano(text: string): boolean {
  const normal = text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
  return (
    /\b(hablar|comunicar|comunicarme|pasame|pasarme|comunicame)\b.*\bcon (la |una |un |el )?(secretaria|persona|humano|asesor|asesora|alguien)\b/.test(
      normal
    ) || /\b(agente humano|atencion humana|quiero (a )?la secretaria)\b/.test(normal)
  );
}
