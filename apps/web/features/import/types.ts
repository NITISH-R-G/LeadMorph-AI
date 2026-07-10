export type ImportStatus =
  | "idle"
  | "file-selected"
  | "preview-generating"
  | "preview-ready"
  | "awaiting-confirmation"
  | "preparing-import"
  | "import-running"
  | "import-succeeded"
  | "import-failed";

export type ImportPhase =
  "preparing" | "uploading" | "waiting" | "processing" | "completed";

export interface ImportPreviewResponse {
  columns: string[];
  rows: Record<string, string>[];
}

export interface ImportSession {
  id: string;
  file?: File;
  preview?: ImportPreviewResponse;
  warnings: string[];
  parserMetrics: {
    parseTimeMs: number;
    rowCount: number;
    columnCount: number;
    truncated: boolean;
  };
  status: ImportStatus;
  result?: ImportResult;
  processorState?: {
    startedAt?: number;
    completedAt?: number;
    phase?: ImportPhase;
    requestId?: string;
    errorMessage?: string;
  };
}

export interface ImportResult {
  success: boolean;
  importedRows: number;
  failedRows: number;
  message?: string;
}

export interface ImportProcessor {
  process(
    session: ImportSession,
    onProgress?: (phase: ImportPhase) => void
  ): Promise<ImportResult>;
  cancel(sessionId: string): Promise<void>;
  getStatus(
    sessionId: string
  ): Promise<{ phase: ImportPhase; progress?: number }>;
}
