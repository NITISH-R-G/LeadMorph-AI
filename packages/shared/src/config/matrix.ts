export const ENVIRONMENT_MATRIX = {
  development: {
    apiBaseUrl: "http://localhost:4000",
    webBaseUrl: "http://localhost:3001",
    maxUploadSizeBytes: 25 * 1024 * 1024,
    maxPreviewRows: 100,
    aiBatchMinRows: 25,
    aiBatchMaxRows: 75,
    aiMaxRetries: 3,
    aiTimeoutMs: 30_000,
    enableRateLimiting: false,
    enablePromptLogging: true,
    logLevel: "debug"
  },
  test: {
    apiBaseUrl: "http://127.0.0.1:4000",
    webBaseUrl: "http://127.0.0.1:3001",
    maxUploadSizeBytes: 10 * 1024 * 1024,
    maxPreviewRows: 100,
    aiBatchMinRows: 10,
    aiBatchMaxRows: 25,
    aiMaxRetries: 2,
    aiTimeoutMs: 15_000,
    enableRateLimiting: false,
    enablePromptLogging: false,
    logLevel: "info"
  },
  production: {
    apiBaseUrl: "https://api.leadmorph.ai",
    webBaseUrl: "https://leadmorph.ai",
    maxUploadSizeBytes: 25 * 1024 * 1024,
    maxPreviewRows: 100,
    aiBatchMinRows: 25,
    aiBatchMaxRows: 75,
    aiMaxRetries: 3,
    aiTimeoutMs: 30_000,
    enableRateLimiting: true,
    enablePromptLogging: false,
    logLevel: "info"
  }
} as const;
