import { rm } from "node:fs/promises";
import { existsSync } from "node:fs";

const targets = [
  "node_modules",
  "apps/web/node_modules",
  "apps/web/.next",
  "apps/api/node_modules",
  "packages/shared/node_modules",
  "packages/ai/node_modules",
  "packages/csv/node_modules",
  "packages/ui/node_modules",
  "dist",
  "coverage"
];

for (const target of targets) {
  if (existsSync(target)) {
    await rm(target, { recursive: true, force: true });
  }
}
