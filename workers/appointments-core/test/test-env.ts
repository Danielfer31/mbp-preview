import { env } from "cloudflare:test";
import type { Env } from "../src/types";

export interface TestEnv extends Env {
  TEST_MIGRATIONS: Array<{ name: string; queries: string[] }>;
}

export const testEnv = env as unknown as TestEnv;
