import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "@leadmorph/db/src/schema/index.js";
import {
  DrizzleImportRepository,
  DrizzleSessionRepository,
  DrizzleCheckpointRepository,
  DrizzleDeadLetterRepository,
  DrizzleEvaluationRepository,
  DrizzleMetricsRepository,
  DrizzleUnitOfWork
} from "@leadmorph/db";
import {
  DefaultEventEmitter,
  MetricsCollector,
  TraceContextManager,
  StructuredLogger,
  systemClock,
  CircuitBreaker,
  DEFAULT_CIRCUIT_BREAKER_CONFIG
} from "@leadmorph-ai/ai";
import { RuntimeConfig, RuntimeContext, Runtime } from "./context.js";

export function createRuntime(config: RuntimeConfig): Runtime {
  const sqlite = new Database(config.dbPath);
  const db = drizzle(sqlite, { schema });

  const eventBus = new DefaultEventEmitter();
  const metrics = new MetricsCollector(systemClock);
  const tracer = new TraceContextManager(systemClock);
  const logger = new StructuredLogger();

  const context: RuntimeContext = {
    db,
    repositories: {
      imports: new DrizzleImportRepository(db as any),
      sessions: new DrizzleSessionRepository(db as any),
      checkpoints: new DrizzleCheckpointRepository(db as any),
      deadLetters: new DrizzleDeadLetterRepository(db as any),
      evaluations: new DrizzleEvaluationRepository(db as any),
      metrics: new DrizzleMetricsRepository(db as any),
      uow: new DrizzleUnitOfWork(db as any)
    },
    observability: {
      eventBus,
      metrics,
      tracer,
      logger
    },
    reliability: {
      circuitBreaker: new CircuitBreaker(
        "global-ai-provider",
        {
          ...DEFAULT_CIRCUIT_BREAKER_CONFIG,
          failureThreshold: 5
        },
        eventBus,
        systemClock
      ),
      clock: systemClock
    },
    config
  };

  return {
    context,
    async start() {
      // In production, migrations could run here using drizzle-migrate
      context.observability.logger.subscribe(eventBus);
      context.observability.metrics.subscribe(eventBus);
    },
    async stop() {
      context.observability.logger.teardown(eventBus);
      context.observability.metrics.teardown(eventBus);
      sqlite.close();
    }
  };
}
