import assert from "node:assert/strict";
import test from "node:test";
import { afterEach, beforeEach } from "node:test";
import {
  createSharedRuntimeConfig,
  ENVIRONMENT_MATRIX,
  readEnvValue,
  sharedRuntimeConfigSchema
} from "../src/index.js";

const originalEnv = { ...process.env };

beforeEach(() => {
  process.env = { ...originalEnv };
});

afterEach(() => {
  process.env = { ...originalEnv };
});

test("shared runtime config validates development defaults", () => {
  const config = createSharedRuntimeConfig({
    nodeEnv: "development"
  });

  assert.equal(config.nodeEnv, "development");
  assert.equal(config.apiBaseUrl, "http://localhost:4000");
  assert.equal(config.maxUploadSizeBytes, 25 * 1024 * 1024);
  assert.equal(config.enableRateLimiting, false);
  assert.equal(config.logLevel, "debug");
});

test("shared runtime config validates production overrides", () => {
  const config = createSharedRuntimeConfig({
    nodeEnv: "production",
    apiBaseUrl: "https://api.example.com",
    webBaseUrl: "https://app.example.com",
    maxUploadSizeBytes: 10_000,
    maxPreviewRows: 50,
    aiBatchMinRows: 10,
    aiBatchMaxRows: 20,
    aiMaxRetries: 4,
    aiTimeoutMs: 45_000,
    enableRateLimiting: true,
    enablePromptLogging: false,
    logLevel: "warn"
  });

  assert.equal(config.nodeEnv, "production");
  assert.equal(config.maxPreviewRows, 50);
  assert.equal(config.enableRateLimiting, true);
  assert.equal(config.logLevel, "warn");
});

test("shared runtime config parses string overrides and test defaults", () => {
  const config = createSharedRuntimeConfig({
    nodeEnv: "test",
    apiBaseUrl: "https://api.test.example.com",
    webBaseUrl: "https://web.test.example.com",
    maxUploadSizeBytes: "1048576",
    maxPreviewRows: "25",
    aiBatchMinRows: "5",
    aiBatchMaxRows: "10",
    aiMaxRetries: "2",
    aiTimeoutMs: "15000",
    enableRateLimiting: "true",
    enablePromptLogging: "false",
    logLevel: "info"
  });

  assert.equal(config.nodeEnv, "test");
  assert.equal(config.maxUploadSizeBytes, 1_048_576);
  assert.equal(config.maxPreviewRows, 25);
  assert.equal(config.aiBatchMinRows, 5);
  assert.equal(config.aiBatchMaxRows, 10);
  assert.equal(config.aiMaxRetries, 2);
  assert.equal(config.aiTimeoutMs, 15_000);
  assert.equal(config.enableRateLimiting, true);
  assert.equal(config.enablePromptLogging, false);
  assert.equal(config.logLevel, "info");
});

test("shared runtime config falls back when numeric parsing fails", () => {
  const config = createSharedRuntimeConfig({
    nodeEnv: "development",
    maxUploadSizeBytes: "not-a-number"
  });

  assert.equal(
    config.maxUploadSizeBytes,
    ENVIRONMENT_MATRIX.development.maxUploadSizeBytes
  );
});

test("shared runtime schema rejects invalid env values", () => {
  const result = sharedRuntimeConfigSchema.safeParse({
    nodeEnv: "staging",
    appName: "LeadMorph-AI",
    apiBaseUrl: "http://localhost:4000",
    webBaseUrl: "http://localhost:3001",
    maxUploadSizeBytes: 1,
    maxPreviewRows: 1,
    aiBatchMinRows: 1,
    aiBatchMaxRows: 1,
    aiMaxRetries: 1,
    aiTimeoutMs: 1,
    enableRateLimiting: true,
    enablePromptLogging: false,
    logLevel: "info"
  });

  assert.equal(result.success, false);
});

test("environment matrix documents all runtime modes", () => {
  assert.equal(ENVIRONMENT_MATRIX.development.enablePromptLogging, true);
  assert.equal(ENVIRONMENT_MATRIX.test.aiMaxRetries, 2);
  assert.equal(ENVIRONMENT_MATRIX.production.enableRateLimiting, true);
});

test("readEnvValue returns explicit values and fallback defaults", () => {
  process.env.LEADMORPH_RUNTIME_VALUE = "configured";

  assert.equal(
    readEnvValue("LEADMORPH_RUNTIME_VALUE", "fallback"),
    "configured"
  );
  assert.equal(readEnvValue("LEADMORPH_MISSING_VALUE", "fallback"), "fallback");
});
