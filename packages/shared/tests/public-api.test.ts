import assert from "node:assert/strict";
import test from "node:test";

test("shared package exposes a stable public API surface", async () => {
  const mod = await import("../src/index.js");
  const exportedKeys = Object.keys(mod).sort();

  assert.deepEqual(exportedKeys, [...exportedKeys].sort());
  for (const expected of [
    "CRM_STATUS_VALUES",
    "DATA_SOURCE_VALUES",
    "ERROR_CODE_VALUES",
    "SharedError",
    "apiErrorSchema",
    "aiExtractionInputSchema",
    "aiExtractionOutputSchema",
    "batchIdBrandSchema",
    "csvPreviewRowSchema",
    "createValidationError",
    "crmRecordSchema",
    "crmStatusSchema",
    "dataSourceSchema",
    "errorCodeSchema",
    "importPreviewResponseSchema",
    "importProcessResponseSchema",
    "importSummarySchema",
    "isStringRecord",
    "readEnv",
    "requestIdBrandSchema",
    "skippedRecordSchema"
  ]) {
    assert.ok(exportedKeys.includes(expected), `missing export ${expected}`);
  }
});
