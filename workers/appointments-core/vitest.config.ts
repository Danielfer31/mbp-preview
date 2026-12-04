import { cloudflareTest, readD1Migrations } from "@cloudflare/vitest-pool-workers";
import { defineConfig } from "vitest/config";
import { randomBytes } from "node:crypto";
import path from "node:path";

// Clave de prueba valida (32 bytes AES-256), generada por corrida — nunca usar en produccion.
const TEST_MOTIVO_KEY = randomBytes(32).toString("base64");

export default defineConfig(async () => {
  const migrationsPath = path.join(import.meta.dirname, "migrations");
  const migrations = await readD1Migrations(migrationsPath);

  return {
    plugins: [
      cloudflareTest({
        wrangler: { configPath: "./wrangler.toml" },
        miniflare: {
          bindings: {
            TEST_MIGRATIONS: migrations,
            MOTIVO_ENCRYPTION_KEY: TEST_MOTIVO_KEY,
            CONTACT_HMAC_KEY: "test-contact-hmac-key",
            CONTACT_ENCRYPTION_KEY: TEST_MOTIVO_KEY,
            WHATSAPP_APP_SECRET: "test-whatsapp-app-secret",
            WHATSAPP_VERIFY_TOKEN: "test-whatsapp-verify-token",
            WHATSAPP_ACCESS_TOKEN: "test-whatsapp-access-token",
            WHATSAPP_PHONE_NUMBER_ID: "test-phone-number-id",
            WHATSAPP_REMINDER_TEMPLATE: "recordatorio_cita_aprobado",
            ACCESS_TEAM_DOMAIN: "consultorio-mbp.cloudflareaccess.com",
            ACCESS_AUDIENCE: "test-access-audience",
            ADMIN_EMAIL_ALLOWLIST: "secretaria@example.com",
            GOOGLE_CALENDAR_ID: "test-calendar@example.com",
            GOOGLE_SERVICE_ACCOUNT_JSON: "{}",
            RESEND_API_KEY: "test-resend-key",
          },
        },
      }),
    ],
    test: {
      setupFiles: ["./test/apply-migrations.ts"],
    },
  };
});
