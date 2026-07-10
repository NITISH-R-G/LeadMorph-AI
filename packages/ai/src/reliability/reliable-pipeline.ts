/**
 * reliable-pipeline.ts — LM-020
 *
 * The only public entry point for executing an import.
 * Composes all reliability primitives around AIPipeline:
 *
 *   Deduplication → Session → Checkpoint → ProviderExecutor(CB+Retry) → AIPipeline → DLQ
 *
 * No other component should call AIPipeline directly.
 */

import { randomUUID } from "node:crypto";
import type {
  PreviewModelDTO,
  CrmRecord,
  BatchMetrics
} from "@leadmorph-ai/shared";
import type { AIProvider } from "../providers/provider.js";
import { BatchPlanner } from "../planner/batch-planner.js";
import { PromptBuilder } from "../prompt/builder.js";
import { ResponseParser } from "../parser/response-parser.js";
import { responseValidator } from "../validation/response-validator.js";
import { MappingEngine } from "../mapping/mapping-engine.js";
import type { MappingConfig } from "../mapping/types.js";

import {
  ProviderExecutor,
  ProviderExecutorConfig
} from "./provider-executor.js";
import {
  ImportSession,
  ImportSessionStore,
  InMemoryImportSessionStore,
  transitionSession
} from "./import-session.js";
import { CheckpointManager } from "./checkpoint.js";
import {
  DeadLetterQueue,
  DeadLetterEntry,
  AttemptRecord
} from "./dead-letter-queue.js";
import { DeduplicationStore } from "./deduplication.js";
import { CancellationToken } from "./cancellation.js";
import {
  ReliabilityEventEmitter,
  DefaultEventEmitter,
  makeEvent
} from "./events.js";
import { CancellationError } from "./errors.js";
import { RetryPolicy, DEFAULT_RETRY_POLICY, withRetry } from "./retry.js";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ReliablePipelineConfig {
  batchSize?: number;
  mappingConfig?: MappingConfig;
  retryPolicy?: Partial<RetryPolicy>;
  executorConfig?: ProviderExecutorConfig;
  sessionStore?: ImportSessionStore;
  deduplicationStore?: DeduplicationStore;
  deadLetterQueue?: DeadLetterQueue;
  checkpointManager?: CheckpointManager;
  emitter?: ReliabilityEventEmitter;
}

export interface ReliablePipelineInput {
  previewModel: PreviewModelDTO;
  /** Raw CSV bytes used for duplicate detection */
  rawCsvContent: string;
  /** Optional: resume an existing session (must be in "processing" state) */
  existingSessionId?: string;
}

export interface ReliablePipelineResult {
  sessionId: string;
  idempotencyKey: string;
  phase: ImportSession["phase"];
  importedRows: number;
  failedRows: number;
  deadLetterCount: number;
  records: CrmRecord[];
  metrics: BatchMetrics[];
  checkpointBatchIndex: number;
  /** Set when a duplicate was detected; no processing was performed */
  duplicateOfSessionId?: string;
}

// ─── ReliablePipeline ─────────────────────────────────────────────────────────

export class ReliablePipeline {
  private readonly executor: ProviderExecutor;
  private readonly sessionStore: ImportSessionStore;
  private readonly dedup: DeduplicationStore;
  private readonly dlq: DeadLetterQueue;
  private readonly checkpoints: CheckpointManager;
  private readonly emitter: ReliabilityEventEmitter;
  private readonly retryPolicy: RetryPolicy;
  private readonly batchSize: number;
  private readonly mappingConfig: MappingConfig;

  /** Tracks active cancellation tokens keyed by session ID */
  private readonly cancellationTokens = new Map<string, CancellationToken>();

  constructor(
    private readonly provider: AIProvider,
    config: ReliablePipelineConfig = {}
  ) {
    this.batchSize = config.batchSize ?? 25;
    this.mappingConfig = config.mappingConfig ?? {
      fieldThresholds: {},
      conflictStrategies: {}
    };
    this.retryPolicy = { ...DEFAULT_RETRY_POLICY, ...config.retryPolicy };
    this.emitter = config.emitter ?? new DefaultEventEmitter();
    this.executor = new ProviderExecutor(
      provider,
      config.executorConfig ?? {},
      this.emitter
    );
    this.sessionStore = config.sessionStore ?? new InMemoryImportSessionStore();
    this.dedup = config.deduplicationStore ?? new DeduplicationStore();
    this.dlq = config.deadLetterQueue ?? new DeadLetterQueue();
    this.checkpoints = config.checkpointManager ?? new CheckpointManager();
  }

  // ─── Public API ─────────────────────────────────────────────────────────────

  /**
   * Execute a reliable import. Returns immediately with session metadata if
   * a duplicate is detected. Otherwise, processes all batches with full
   * retry/checkpoint/DLQ support.
   */
  async run(input: ReliablePipelineInput): Promise<ReliablePipelineResult> {
    const fileHash = DeduplicationStore.hash(input.rawCsvContent);

    // ── Duplicate check ──────────────────────────────────────────────────────
    const existing = this.dedup.isDuplicate(fileHash);
    if (existing) {
      this.emitter.emit(
        makeEvent("DuplicateDetected", {
          data: { originalSessionId: existing.sessionId, fileHash }
        })
      );
      const existingSession = await this.sessionStore.get(existing.sessionId);
      return {
        sessionId: existing.sessionId,
        idempotencyKey: existingSession?.idempotencyKey ?? existing.sessionId,
        phase: existingSession?.phase ?? "completed",
        importedRows: existingSession?.importedRows ?? 0,
        failedRows: existingSession?.failedRows ?? 0,
        deadLetterCount: existingSession?.deadLetterCount ?? 0,
        records: [],
        metrics: [],
        checkpointBatchIndex: existingSession?.completedBatches ?? 0,
        duplicateOfSessionId: existing.sessionId
      };
    }

    // ── Create or resume session ─────────────────────────────────────────────
    let session: ImportSession;
    let resumeFromBatch = 0;

    if (input.existingSessionId) {
      const existing = await this.sessionStore.get(input.existingSessionId);
      if (!existing)
        throw new Error(`Session '${input.existingSessionId}' not found`);
      session = existing;
      resumeFromBatch = this.checkpoints.resumeFromBatch(session.sessionId);
    } else {
      const idempotencyKey = randomUUID();
      const sessionId = randomUUID();
      const planner = new BatchPlanner(this.batchSize);
      const batches = planner.planBatches(input.previewModel.sampleRows);

      session = {
        sessionId,
        fileHash,
        idempotencyKey,
        phase: "preparing",
        totalBatches: batches.length,
        completedBatches: 0,
        importedRows: 0,
        failedRows: 0,
        deadLetterCount: 0,
        startedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await this.sessionStore.create(session);
      this.dedup.register(fileHash, sessionId);
      this.checkpoints.initialize(sessionId, batches.length);

      this.emitter.emit(
        makeEvent("SessionCreated", { sessionId, data: { idempotencyKey } })
      );
    }

    // ── Set up cancellation token ────────────────────────────────────────────
    const token = new CancellationToken(session.sessionId);
    this.cancellationTokens.set(session.sessionId, token);

    // ── Transition to processing ─────────────────────────────────────────────
    session = transitionSession(session, "waiting");
    await this.sessionStore.update(session);
    session = transitionSession(session, "processing");
    await this.sessionStore.update(session);
    this.emitter.emit(
      makeEvent("SessionStarted", { sessionId: session.sessionId })
    );

    // ── Execute batches ──────────────────────────────────────────────────────
    const allRecords: CrmRecord[] = [];
    const allMetrics: BatchMetrics[] = [];

    const planner = new BatchPlanner(this.batchSize);
    const builder = new PromptBuilder();
    const parser = new ResponseParser();
    const validator = responseValidator;
    const mappingEngine = new MappingEngine(this.mappingConfig);

    const batches = planner.planBatches(input.previewModel.sampleRows);

    for (let i = resumeFromBatch; i < batches.length; i++) {
      const batch = batches[i];

      // Check cancellation before each batch
      try {
        token.throwIfCancelled();
      } catch {
        session = transitionSession(session, "cancelled");
        await this.sessionStore.update(session);
        this.emitter.emit(
          makeEvent("SessionCancelled", { sessionId: session.sessionId })
        );
        return this.buildResult(session, allRecords, allMetrics);
      }

      this.emitter.emit(
        makeEvent("BatchStarted", {
          sessionId: session.sessionId,
          batchId: batch.batchId,
          data: { batchIndex: i, totalBatches: batches.length }
        })
      );

      const request = builder.build(input.previewModel.columns, batch.rows);
      const startedAt = new Date().toISOString();
      const attemptHistory: AttemptRecord[] = [];

      try {
        const response = await withRetry(
          async () => {
            return this.executor.generate(request, {
              sessionId: session.sessionId,
              batchId: batch.batchId,
              emitter: this.emitter
            });
          },
          this.retryPolicy,
          {
            sessionId: session.sessionId,
            batchId: batch.batchId,
            emitter: this.emitter
          }
        );

        const parsed = parser.parse(response.rawText);
        const validated = validator.validate(parsed.parsedJson);

        const mappedRecords: CrmRecord[] = validated.records.map((record) => {
          const raw = record as unknown as Record<string, string>;
          const { mapped } = mappingEngine.process(raw);
          return MappingEngine.flatten(mapped);
        });

        allRecords.push(...mappedRecords);

        allMetrics.push({
          batchId: batch.batchId,
          provider: response.provider,
          model: response.model,
          promptVersion: request.promptVersion,
          rowsProcessed: validated.records.length,
          latencyMs: response.latencyMs,
          validationErrors: parsed.parseError
            ? batch.batchSize
            : validated.validationErrors,
          startedAt,
          completedAt: new Date().toISOString()
        });

        // Commit checkpoint
        const cp = this.checkpoints.commit(
          session.sessionId,
          i,
          mappedRecords.length
        );
        session = {
          ...session,
          completedBatches: i + 1,
          importedRows: session.importedRows + mappedRecords.length,
          updatedAt: new Date().toISOString()
        };
        await this.sessionStore.update(session);

        this.emitter.emit(
          makeEvent("CheckpointWritten", {
            sessionId: session.sessionId,
            batchId: batch.batchId,
            data: { batchIndex: i, recordsCommitted: cp.recordsCommitted }
          })
        );
        this.emitter.emit(
          makeEvent("BatchSucceeded", {
            sessionId: session.sessionId,
            batchId: batch.batchId
          })
        );
      } catch (err) {
        // Cancelled — propagate
        if (err instanceof CancellationError) {
          session = transitionSession(session, "cancelled");
          await this.sessionStore.update(session);
          this.emitter.emit(
            makeEvent("SessionCancelled", { sessionId: session.sessionId })
          );
          return this.buildResult(session, allRecords, allMetrics);
        }

        // Fatal or retry-exhausted — send to DLQ, continue other batches
        const entry: DeadLetterEntry = {
          sessionId: session.sessionId,
          batchId: batch.batchId,
          rows: batch.rows,
          provider: this.provider.constructor.name,
          model: "unknown",
          promptVersion: request.promptVersion,
          attempts: attemptHistory,
          exhaustedAt: new Date().toISOString()
        };
        this.dlq.enqueue(entry);

        session = {
          ...session,
          failedRows: session.failedRows + batch.batchSize,
          deadLetterCount: session.deadLetterCount + 1,
          updatedAt: new Date().toISOString()
        };
        await this.sessionStore.update(session);

        this.emitter.emit(
          makeEvent("DeadLetterEnqueued", {
            sessionId: session.sessionId,
            batchId: batch.batchId,
            data: {
              errorName: err instanceof Error ? err.name : "UnknownError"
            }
          })
        );
        this.emitter.emit(
          makeEvent("BatchFailed", {
            sessionId: session.sessionId,
            batchId: batch.batchId
          })
        );

        allMetrics.push({
          batchId: batch.batchId,
          provider: "unknown",
          model: "unknown",
          promptVersion: request.promptVersion,
          rowsProcessed: 0,
          latencyMs: 0,
          validationErrors: batch.batchSize,
          startedAt,
          completedAt: new Date().toISOString()
        });
      }
    }

    // ── Complete session ─────────────────────────────────────────────────────
    session = transitionSession(session, "completed");
    await this.sessionStore.update(session);
    this.cancellationTokens.delete(session.sessionId);
    this.emitter.emit(
      makeEvent("SessionCompleted", { sessionId: session.sessionId })
    );

    return this.buildResult(session, allRecords, allMetrics);
  }

  /**
   * Cancel an in-flight import session.
   */
  cancel(sessionId: string): boolean {
    const token = this.cancellationTokens.get(sessionId);
    if (!token) return false;
    token.cancel();
    this.emitter.emit(makeEvent("Cancelled", { sessionId }));
    return true;
  }

  // ─── Private Helpers ─────────────────────────────────────────────────────────

  private buildResult(
    session: ImportSession,
    records: CrmRecord[],
    metrics: BatchMetrics[]
  ): ReliablePipelineResult {
    return {
      sessionId: session.sessionId,
      idempotencyKey: session.idempotencyKey,
      phase: session.phase,
      importedRows: session.importedRows,
      failedRows: session.failedRows,
      deadLetterCount: session.deadLetterCount,
      records,
      metrics,
      checkpointBatchIndex: session.completedBatches
    };
  }
}
