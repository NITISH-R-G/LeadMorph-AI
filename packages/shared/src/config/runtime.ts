import { z } from "zod";
import { ENVIRONMENT_MATRIX } from "./matrix.js";

const environmentSchema = z.enum(["development", "test", "production"]);

export const sharedRuntimeConfigSchema = z.object({
  nodeEnv: environmentSchema,
  appName: z.string().min(1).default("LeadMorph-AI"),
  apiBaseUrl: z.string().url(),
  webBaseUrl: z.string().url(),
  maxUploadSizeBytes: z.number().int().positive(),
  maxPreviewRows: z.number().int().positive(),
  aiBatchMinRows: z.number().int().positive(),
  aiBatchMaxRows: z.number().int().positive(),
  aiMaxRetries: z.number().int().nonnegative(),
  aiTimeoutMs: z.number().int().positive(),
  enableRateLimiting: z.boolean(),
  enablePromptLogging: z.boolean(),
  logLevel: z.enum(["debug", "info", "warn", "error"])
});

export type SharedRuntimeConfig = z.infer<typeof sharedRuntimeConfigSchema>;

export type SharedRuntimeConfigInput = {
  nodeEnv?: string;
  appName?: string;
  apiBaseUrl?: string;
  webBaseUrl?: string;
  maxUploadSizeBytes?: string | number;
  maxPreviewRows?: string | number;
  aiBatchMinRows?: string | number;
  aiBatchMaxRows?: string | number;
  aiMaxRetries?: string | number;
  aiTimeoutMs?: string | number;
  enableRateLimiting?: string | boolean;
  enablePromptLogging?: string | boolean;
  logLevel?: string;
};

function parseBoolean(
  value: string | boolean | undefined,
  fallback: boolean
): boolean {
  if (value === undefined) {
    return fallback;
  }
  if (typeof value === "boolean") {
    return value;
  }
  return ["1", "true", "yes", "on"].includes(value.toLowerCase());
}

function parseNumber(
  value: string | number | undefined,
  fallback: number
): number {
  if (value === undefined) {
    return fallback;
  }
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(parsed)) {
    return fallback;
  }
  return parsed;
}

export function createSharedRuntimeConfig(
  input: SharedRuntimeConfigInput
): SharedRuntimeConfig {
  const envName = input.nodeEnv ?? "development";
  const envDefaults =
    envName === "production"
      ? ENVIRONMENT_MATRIX.production
      : envName === "test"
        ? ENVIRONMENT_MATRIX.test
        : ENVIRONMENT_MATRIX.development;

  return sharedRuntimeConfigSchema.parse({
    nodeEnv: envName,
    appName: input.appName ?? "LeadMorph-AI",
    apiBaseUrl: input.apiBaseUrl ?? envDefaults.apiBaseUrl,
    webBaseUrl: input.webBaseUrl ?? envDefaults.webBaseUrl,
    maxUploadSizeBytes: parseNumber(
      input.maxUploadSizeBytes,
      envDefaults.maxUploadSizeBytes
    ),
    maxPreviewRows: parseNumber(
      input.maxPreviewRows,
      envDefaults.maxPreviewRows
    ),
    aiBatchMinRows: parseNumber(
      input.aiBatchMinRows,
      envDefaults.aiBatchMinRows
    ),
    aiBatchMaxRows: parseNumber(
      input.aiBatchMaxRows,
      envDefaults.aiBatchMaxRows
    ),
    aiMaxRetries: parseNumber(input.aiMaxRetries, envDefaults.aiMaxRetries),
    aiTimeoutMs: parseNumber(input.aiTimeoutMs, envDefaults.aiTimeoutMs),
    enableRateLimiting: parseBoolean(
      input.enableRateLimiting,
      envDefaults.enableRateLimiting
    ),
    enablePromptLogging: parseBoolean(
      input.enablePromptLogging,
      envDefaults.enablePromptLogging
    ),
    logLevel: input.logLevel ?? envDefaults.logLevel
  });
}

export function readEnvValue(
  name: string,
  fallback?: string
): string | undefined {
  const value = process.env[name];
  return value && value.length > 0 ? value : fallback;
}
