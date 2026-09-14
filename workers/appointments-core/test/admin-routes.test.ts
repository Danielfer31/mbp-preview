import { describe, expect, it } from "vitest";
import { handleAdminRequest } from "../src/http/admin-routes";
import { testEnv } from "./test-env";

describe("rutas protegidas de secretaria", () => {
  it("returns 401 for an admin route without a verified Access identity", async () => {
    const response = await handleAdminRequest(
      new Request("https://api.example.test/admin/reservas"),
      testEnv
    );

    expect(response.status).toBe(401);
  });

  it("returns 401 for a malformed Access JWT", async () => {
    const response = await handleAdminRequest(
      new Request("https://api.example.test/admin/reservas", {
        headers: { "Cf-Access-Jwt-Assertion": "not-a-jwt" },
      }),
      testEnv
    );

    expect(response.status).toBe(401);
  });
});
