import {
  ImportRepository,
  SessionRepository,
  CheckpointRepository,
  DeadLetterRepository,
  EvaluationRepository,
  MetricsRepository,
  UnitOfWork
} from "@leadmorph/db";
import {
  ReliabilityEventEmitter,
  MetricsCollector,
  TraceContextManager,
  StructuredLogger,
  Clock,
  CircuitBreaker
} from "@leadmorph-ai/ai";

export interface RuntimeConfig {
  dbPath: string;
}

export interface RuntimeContext {
  // db is typed as `any` to avoid Drizzle schema-variance errors.
  // All DB access must go through the repository interfaces below.
   
  db: any;
  repositories: {
    imports: ImportRepository;
    sessions: SessionRepository;
    checkpoints: CheckpointRepository;
    deadLetters: DeadLetterRepository;
    evaluations: EvaluationRepository;
    metrics: MetricsRepository;
    uow: UnitOfWork;
  };
  observability: {
    eventBus: ReliabilityEventEmitter;
    metrics: MetricsCollector;
    tracer: TraceContextManager;
    logger: StructuredLogger;
  };
  reliability: {
    circuitBreaker: CircuitBreaker;
    clock: Clock;
  };
  config: RuntimeConfig;
}

export interface Runtime {
  context: RuntimeContext;
  start(): Promise<void>;
  stop(): Promise<void>;
}
