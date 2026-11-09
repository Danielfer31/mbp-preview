import { beforeEach, describe, expect, it, vi } from "vitest";
import * as client from "../src/whatsapp/client";
import * as fsm from "../src/whatsapp/fsm";
import { conversar } from "../src/whatsapp/conversation";
import { estaPausado, parseEcho, pausar } from "../src/whatsapp/handoff";
import { webhook } from "../src/whatsapp/webhook";
import type { Env } from "../src/types";
import { testEnv } from "./test-env";

const on = { ...testEnv, CONVERSATION_ENABLED: "true" } as Env;
const T0 = new Date("2026-11-09T15:00:00.000Z");
const hora = (h: number) => new Date(T0.getTime() + h * 60 * 60 * 1000);

async function firmar(body: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(testEnv.WHATSAPP_APP_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const digest = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body));
  return `sha256=${Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("")}`;
}

async function enviar(payload: unknown): Promise<Response> {
  const body = JSON.stringify(payload);
  return webhook(
    new Request("https://api.example.test/webhook/whatsapp", {
      method: "POST",
      headers: { "X-Hub-Signature-256": await firmar(body) },
      body,
    }),
    on
  );
}

function eco(to: string, id: string) {
  return {
    entry: [
      {
        changes: [
          {
            field: "smb_message_echoes",
            value: { message_echoes: [{ from: "573243363349", to, id, type: "text", text: { body: "Hola, soy la secretaria" } }] },
          },
        ],
      },
    ],
  };
}

function mensaje(from: string, id: string, body: string) {
  return { entry: [{ changes: [{ value: { messages: [{ from, id, type: "text", text: { body } }] } }] }] };
}

beforeEach(() => {
  vi.restoreAllMocks();
  vi.spyOn(client, "sendWhatsAppMessage").mockResolvedValue(undefined);
});

describe("pausa del bot cuando escribe la secretaria", () => {
  it("eco_de_la_app_marca_pausa_para_ese_paciente", async () => {
    expect(parseEcho(eco("573009990001", "e1"))).toEqual({ to: "573009990001" });
    expect(await estaPausado(on, "573009990001", T0)).toBe(false);
    const respuesta = await enviar(eco("573009990001", "e1"));
    expect(respuesta.status).toBe(200);
    expect(await estaPausado(on, "573009990001", new Date())).toBe(true);
    expect(client.sendWhatsAppMessage).not.toHaveBeenCalled();
  });

  it("chat_en_pausa_no_recibe_respuesta_automatica", async () => {
    const spy = vi.spyOn(fsm, "procesarMensaje").mockResolvedValue([{ to: "573009990002", text: "no debe salir" }]);
    await enviar(eco("573009990002", "e2"));
    const respuesta = await enviar(mensaje("573009990002", "m-pausa-1", "Hola"));
    expect(respuesta.status).toBe(200);
    expect(spy).not.toHaveBeenCalled();
    expect(client.sendWhatsAppMessage).not.toHaveBeenCalled();

    await enviar(mensaje("573009990003", "m-libre-1", "Hola"));
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it("pausa_vence_a_las_12_horas", async () => {
    await pausar(on, "573009990004", T0);
    expect(await estaPausado(on, "573009990004", hora(11))).toBe(true);
    expect(await estaPausado(on, "573009990004", hora(13))).toBe(false);
  });

  it("paciente_pide_secretaria_activa_pausa_y_responde_derivado", async () => {
    const out = await conversar(on, "573009990005", "quiero hablar con la secretaria", T0);
    expect(out[0].text).toContain("una persona del consultorio continuará");
    expect(await estaPausado(on, "573009990005", T0)).toBe(true);
    const falso = await conversar(on, "573009990007", "quiero agendar para una persona de 5 años", T0);
    expect(falso[0].text).not.toContain("continuará la conversación");
    expect(await estaPausado(on, "573009990007", T0)).toBe(false);
    const normal = await conversar(on, "573009990006", "Ana Pérez", T0);
    expect(normal[0].text).not.toContain("continuará la conversación");
    expect(await estaPausado(on, "573009990006", T0)).toBe(false);
  });

  it("payload_desconocido_no_falla", async () => {
    expect(parseEcho(undefined)).toBeNull();
    expect(parseEcho("texto")).toBeNull();
    expect(parseEcho({})).toBeNull();
    expect(parseEcho({ entry: [{ changes: [{ field: "smb_message_echoes", value: {} }] }] })).toBeNull();
    expect(parseEcho({ entry: [{ changes: [{ field: "messages", value: { message_echoes: [{ to: "1" }] } }] }] })).toBeNull();
    expect((await enviar({ algo: "raro" })).status).toBe(200);
    expect((await enviar({ entry: [{ changes: [{ field: "smb_message_echoes", value: {} }] }] })).status).toBe(200);
  });
});
