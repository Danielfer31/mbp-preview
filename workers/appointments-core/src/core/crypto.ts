// Cifrado del motivo de consulta (design doc Seccion 12.4): dato de salud, sensible bajo
// Ley 1581/2012. AES-GCM via Web Crypto (crypto.subtle), nativo del runtime Workers.
// Sin fallback en claro: si no hay clave, se lanza error — nunca se persiste sin cifrar.

const IV_LENGTH_BYTES = 12;

function base64Encode(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function base64Decode(value: string): Uint8Array {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

/**
 * Carga la clave AES-256 desde MOTIVO_ENCRYPTION_KEY (binding de entorno, base64 de 32 bytes).
 * Lanza si la variable falta o tiene longitud incorrecta — no hay clave por defecto.
 */
export async function loadKeyFromEnv(rawKey: string | undefined): Promise<CryptoKey> {
  if (!rawKey) {
    throw new Error(
      "MOTIVO_ENCRYPTION_KEY no configurada — no se puede cifrar motivo_nota. " +
        "No existe fallback en claro."
    );
  }
  const keyBytes = base64Decode(rawKey);
  if (keyBytes.length !== 32) {
    throw new Error(
      `MOTIVO_ENCRYPTION_KEY debe decodificar a 32 bytes (AES-256), obtuvo ${keyBytes.length}`
    );
  }
  return crypto.subtle.importKey("raw", keyBytes, { name: "AES-GCM" }, false, [
    "encrypt",
    "decrypt",
  ]);
}

/** Cifra motivo_nota con AES-GCM. Devuelve `${iv_base64}.${ciphertext_base64}`. */
export async function encryptMotivo(plaintext: string, key: CryptoKey): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH_BYTES));
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    new TextEncoder().encode(plaintext)
  );
  return `${base64Encode(iv)}.${base64Encode(new Uint8Array(ciphertext))}`;
}

/** Descifra un valor producido por encryptMotivo. */
export async function decryptMotivo(stored: string, key: CryptoKey): Promise<string> {
  const [ivB64, ciphertextB64] = stored.split(".");
  if (!ivB64 || !ciphertextB64) {
    throw new Error("Formato invalido de motivo_nota_cifrada");
  }
  const plaintext = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: base64Decode(ivB64) },
    key,
    base64Decode(ciphertextB64)
  );
  return new TextDecoder().decode(plaintext);
}
