import { access, readFile } from "node:fs/promises";

const requiredFiles = [
  ".planning/PROJECT.md",
  ".planning/STATE.md",
  ".planning/ROADMAP.md",
  ".planning/REQUIREMENTS.md",
  ".planning/TRACEABILITY.md",
  ".planning/content/CONTENT-INVENTORY.md",
  ".planning/content/PLACEHOLDER-REGISTER.md",
  ".planning/privacy/DATA-MAP.md",
  ".planning/privacy/PRIVACY-BASELINE.md",
  ".planning/adr/ADR-005-web-stack.md",
  ".planning/adr/ADR-008-hosting.md",
  ".planning/adr/ADR-009-analytics.md",
  ".planning/phases/01-public-mvp/01-SPEC.md",
  ".planning/phases/01-public-mvp/01-01-PLAN.md",
  ".planning/phases/01-public-mvp/01-02-PLAN.md",
  ".planning/phases/01-public-mvp/01-03-PLAN.md",
  ".planning/phases/01-public-mvp/01-04-PLAN.md",
  ".planning/phases/01-public-mvp/01-05-PLAN.md",
  ".planning/phases/01-public-mvp/01-06-PLAN.md",
  ".planning/phases/01-public-mvp/01-07-PLAN.md",
  ".planning/phases/01-public-mvp/01-08-PLAN.md",
  ".planning/phases/01-public-mvp/01-09-PLAN.md",
  ".planning/phases/01-public-mvp/01-VERIFICATION.md",
  ".planning/phases/01-public-mvp/01-PLAN-REVIEW.md",
];

const failures = [];

for (const file of requiredFiles) {
  try {
    await access(file);
    const content = await readFile(file, "utf8");
    if (!content.trim()) failures.push(`${file}: empty`);
  } catch {
    failures.push(`${file}: missing`);
  }
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}

console.log(`Planning validation passed (${requiredFiles.length} required files).`);
