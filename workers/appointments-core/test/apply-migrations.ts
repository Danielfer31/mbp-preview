import { applyD1Migrations } from "cloudflare:test";
import { testEnv } from "./test-env";

// Corre 0001_init.sql + 0002_seed.sql contra el D1 local de test antes de cada archivo de
// test — D1 real (Miniflare), no un mock del motor SQL. El indice unico parcial se ejecuta
// de verdad.
await applyD1Migrations(testEnv.APPTS_DB, testEnv.TEST_MIGRATIONS);
