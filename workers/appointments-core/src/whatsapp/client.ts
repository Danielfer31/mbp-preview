import type { Env } from "../types";

const GRAPH_API_VERSION = "v23.0";

export async function sendWhatsAppMessage(
  env: Env,
  to: string,
  text: string
): Promise<void> {
  const response = await fetch(
    `https://graph.facebook.com/${GRAPH_API_VERSION}/${encodeURIComponent(env.WHATSAPP_PHONE_NUMBER_ID)}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.WHATSAPP_ACCESS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: { body: text },
      }),
    }
  );
  if (!response.ok) throw new Error(`WHATSAPP_SEND_FAILED_${response.status}`);
}
