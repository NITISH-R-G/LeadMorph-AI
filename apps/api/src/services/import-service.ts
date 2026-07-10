import { v7 as uuidv7 } from "uuid";
import type {
  ImportResponse,
  ImportProgress,
  CancelResponse
} from "@leadmorph-ai/shared";
import { Buffer } from "node:buffer";
import { fileService } from "./pipeline/file-service.js";
import { AppError } from "../middleware/error-handler.js";
import { getRuntimeConfig } from "@leadmorph-ai/shared";
import { AIPipeline, MockProvider, GeminiProvider } from "@leadmorph-ai/ai";
import { RuntimeContext } from "../runtime/context.js";

export class ImportService {
  constructor(private readonly context: RuntimeContext) {}

  async createImport(
    fileBuffer: Buffer,
    originalFilename?: string
  ): Promise<ImportResponse> {
    const importId = uuidv7();

    // Process the file through the pipeline synchronously for preview
    const previewModel = await fileService.processUpload(fileBuffer);

    // Use Unit of Work for transactional creation
    await this.context.repositories.uow.execute(async (tx) => {
      await this.context.repositories.imports.create(
        {
          id: importId,
          source: originalFilename || "upload",
          status: "processing",
          createdAt: new Date(),
          updatedAt: new Date(),
          totalRecords: previewModel.totalRows,
          processedRecords: 0,
          errorRecords: 0,
          mappedRecords: 0,
          previewModel
        },
        tx
      );

      await this.context.repositories.sessions.create(
        {
          id: uuidv7(),
          importId,
          status: "processing",
          checkpointCount: 0,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        tx
      );
    });

    // Run AI asynchronously
    setTimeout(async () => {
      try {
        const config = getRuntimeConfig();
        const provider =
          config.aiProvider === "gemini"
            ? new GeminiProvider()
            : new MockProvider();

        const pipeline = new AIPipeline(provider, config.aiBatchSize);
        const aiResult = await pipeline.process(previewModel);

        await this.context.repositories.imports.update({
          id: importId,
          status: "completed",
          updatedAt: new Date(),
          processedRecords: previewModel.totalRows,
          mappedRecords: aiResult.records.length,
          errorRecords: previewModel.totalRows - aiResult.records.length
        });
      } catch {
        await this.context.repositories.imports.update({
          id: importId,
          status: "failed",
          updatedAt: new Date()
        });
      }
    });

    return {
      success: true,
      sessionId: importId,
      phase: "processing"
    };
  }

  async getImport(id: string): Promise<ImportProgress> {
    const importRecord = await this.context.repositories.imports.get(id);
    if (!importRecord) {
      throw new AppError(404, "NOT_FOUND", `Import session ${id} not found.`);
    }

    return {
      success: true,
      sessionId: id,
      status: {
        phase: importRecord.status as any,
        progress: importRecord.totalRecords
          ? (importRecord.processedRecords! / importRecord.totalRecords) * 100
          : 0,
        message: importRecord.status === "completed" ? "Done" : "Processing"
      },
      result: {
        success: importRecord.status === "completed",
        importedRows: importRecord.mappedRecords || 0,
        failedRows: importRecord.errorRecords || 0,
        message: "",
        metrics: [],
        deadLetterCount: 0
      },
      preview: importRecord.previewModel || {
        headers: [],
        rows: [],
        totalRows: 0
      }
    };
  }

  async cancelImport(id: string): Promise<CancelResponse> {
    const importRecord = await this.context.repositories.imports.get(id);
    if (!importRecord) {
      throw new AppError(404, "NOT_FOUND", `Import session ${id} not found.`);
    }

    await this.context.repositories.imports.update({
      id,
      status: "cancelled",
      updatedAt: new Date()
    });

    return {
      success: true,
      message: `Import ${id} cancelled successfully`
    };
  }
}
