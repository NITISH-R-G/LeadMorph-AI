import type {
  ImportProcessor,
  ImportSession,
  ImportResult,
  ImportPhase
} from "../types";
import {
  submitImport,
  getImportStatus,
  cancelImport
} from "../../../lib/api/imports";
import { ApiError, NetworkError } from "../../../lib/api/errors";

export class ApiImportProcessor implements ImportProcessor {
  async process(
    session: ImportSession,
    _onProgress?: (_phase: ImportPhase) => void
  ): Promise<ImportResult> {
    try {
      if (!session.file) {
        throw new Error("No file selected for import.");
      }

      // The real backend isn't ready until LM-013.
      // This will either hit a 404 or a network error and be caught below.
      await submitImport(session.file);

      return {
        success: true,
        importedRows: 0,
        failedRows: 0,
        message: "Import started successfully."
      };
    } catch (error) {
      if (error instanceof NetworkError) {
        return {
          success: false,
          importedRows: 0,
          failedRows: 0,
          message: "Backend unavailable"
        };
      }
      if (error instanceof ApiError) {
        return {
          success: false,
          importedRows: 0,
          failedRows: 0,
          message: error.message
        };
      }
      return {
        success: false,
        importedRows: 0,
        failedRows: 0,
        message: "An unexpected error occurred."
      };
    }
  }

  async cancel(sessionId: string): Promise<void> {
    try {
      await cancelImport(sessionId);
    } catch (error) {
      // Ignore for now since backend is unavailable
      console.warn("Could not cancel import", error);
    }
  }

  async getStatus(
    sessionId: string
  ): Promise<{ phase: ImportPhase; progress?: number }> {
    try {
      const response = await getImportStatus(sessionId);
      return {
        phase: response.status.phase as ImportPhase,
        progress: response.status.progress
      };
    } catch {
      throw new Error("Backend unavailable");
    }
  }
}
