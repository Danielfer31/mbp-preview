import type { ContactoCifrado } from "../types";

const CONTACT_IV_BYTES = 12;
const CONTACT_KEY_BYTES = 32;

export function normalizarContacto(raw: string): string {
  const compact = raw.trim().replace(/[\s().-]/g, "");
  const e164 = compact.startsWith("00") ? `+${compact.slice(2)}` : compact;

  if (!/^\+[1-9]\d{7,14}$/.test(e164)) {
    throw new Error("CONTACT_INVALID");
  }

  return e164;
}

function base64Encode(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function base64Decode(value: string): Uint8Array {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  if (!secret) throw new Error("CONTACT_HMAC_KEY_MISSING");
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
}

async function importEncryptionKey(
  secret: string,
  usages: Array<"encrypt" | "decrypt">
): Promise<CryptoKey> {
  if (!secret) throw new Error("CONTACT_ENCRYPTION_KEY_MISSING");
  const keyBytes = base64Decode(secret);
  if (keyBytes.byteLength !== CONTACT_KEY_BYTES) {
    throw new Error("CONTACT_ENCRYPTION_KEY_INVALID");
  }
  return crypto.subtle.importKey(
    "raw",
    keyBytes,
    { name: "AES-GCM" },
    false,
    usages
  );
}

async function hmacContacto(normalized: string, secret: string): Promise<string> {
  const key = await importHmacKey(secret);
  const digest = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(normalized)
  );
  return base64Encode(new Uint8Array(digest));
}

export async function calcularHmacContacto(raw: string, secret: string): Promise<string> {
  return hmacContacto(normalizarContacto(raw), secret);
}

async function encryptContacto(normalized: string, secret: string): Promise<string> {
  const key = await importEncryptionKey(secret, ["encrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(CONTACT_IV_BYTES));
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    new TextEncoder().encode(normalized)
  );
  const combined = new Uint8Array(iv.byteLength + ciphertext.byteLength);
  combined.set(iv);
  combined.set(new Uint8Array(ciphertext), iv.byteLength);
  return base64Encode(combined);
}

export async function protegerContacto(
  raw: string,
  hmacSecret: string,
  encryptionSecret: string,
  expiraEn: string
): Promise<ContactoCifrado> {
  const normalized = normalizarContacto(raw);
  return {
    hmac: await hmacContacto(normalized, hmacSecret),
    ciphertext: await encryptContacto(normalized, encryptionSecret),
    expiraEn,
  };
}

export async function descifrarContacto(
  ciphertext: string,
  encryptionSecret: string
): Promise<string> {
  const combined = base64Decode(ciphertext);
  if (combined.byteLength <= CONTACT_IV_BYTES) {
    throw new Error("CONTACT_CIPHERTEXT_INVALID");
  }
  const key = await importEncryptionKey(encryptionSecret, ["decrypt"]);
  const plaintext = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: combined.slice(0, CONTACT_IV_BYTES) },
    key,
    combined.slice(CONTACT_IV_BYTES)
  );
  return new TextDecoder().decode(plaintext);
}
