import type {
  ImportProcessor,
  ImportSession,
  ImportResult,
  ImportPhase
} from "../types";

export class MockImportProcessor implements ImportProcessor {
  private activeJobs = new Map<string, boolean>();

  async process(
    session: ImportSession,
    onProgress?: (_phase: ImportPhase) => void
  ): Promise<ImportResult> {
    this.activeJobs.set(session.id, true);

    const phases: { phase: ImportPhase; duration: number }[] = [
      { phase: "preparing", duration: 800 },
      { phase: "uploading", duration: 1200 },
      { phase: "waiting", duration: 600 },
      { phase: "processing", duration: 2000 },
      { phase: "completed", duration: 500 }
    ];

    for (const step of phases) {
      if (!this.activeJobs.get(session.id)) {
        throw new Error("Import cancelled by user");
      }

      onProgress?.(step.phase);

      await new Promise((resolve) => setTimeout(resolve, step.duration));
    }

    this.activeJobs.delete(session.id);

    // Simulate 90% success rate on rows
    const totalRows = session.parserMetrics.rowCount || 100;
    const failedRows = Math.floor(totalRows * 0.1);

    return {
      success: true,
      importedRows: totalRows - failedRows,
      failedRows
    };
  }

  async cancel(_sessionId: string): Promise<void> {
    this.activeJobs.set(_sessionId, false);
  }

  async getStatus(
    _sessionId: string
  ): Promise<{ phase: ImportPhase; progress?: number }> {
    return { phase: "processing", progress: 50 }; // Hardcoded for mock
  }
}
