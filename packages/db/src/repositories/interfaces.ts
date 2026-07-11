export interface RepositoryTransaction {
  commit(): Promise<void>;
  rollback(): Promise<void>;
}

export interface UnitOfWork {
  execute<T>(fn: (tx: any) => Promise<T>): Promise<T>;
}

export interface ImportRecord {
  id: string;
  source: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  totalRecords?: number | null;
  processedRecords?: number | null;
  errorRecords?: number | null;
  mappedRecords?: number | null;
  previewModel?: any | null;
}

export interface ImportRepository {
  create(importRecord: ImportRecord, tx?: any): Promise<void>;
  get(id: string, tx?: any): Promise<ImportRecord | undefined>;
  update(
    importRecord: Partial<ImportRecord> & { id: string },
    tx?: any
  ): Promise<void>;
}

export interface SessionRecord {
  id: string;
  importId: string;
  status: string;
  resumeToken?: string | null;
  checkpointCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface SessionRepository {
  create(session: SessionRecord, tx?: any): Promise<void>;
  get(id: string, tx?: any): Promise<SessionRecord | undefined>;
  update(
    session: Partial<SessionRecord> & { id: string },
    tx?: any
  ): Promise<void>;
  delete(id: string, tx?: any): Promise<void>;
}

export interface CheckpointRecord {
  id: string;
  sessionId: string;
  importId: string;
  batchId?: string | null;
  offset: number;
  state: any;
  createdAt: Date;
}

export interface CheckpointRepository {
  create(checkpoint: CheckpointRecord, tx?: any): Promise<void>;
  getLatestForSession(
    sessionId: string,
    tx?: any
  ): Promise<CheckpointRecord | undefined>;
  deleteForSession(sessionId: string, tx?: any): Promise<void>;
}

export interface DeadLetterRecord {
  id: string;
  importId: string;
  sessionId: string;
  payload: any;
  reason: string;
  error?: string | null;
  retryCount: number;
  createdAt: Date;
}

export interface DeadLetterRepository {
  create(deadLetter: DeadLetterRecord, tx?: any): Promise<void>;
  getBySession(sessionId: string, tx?: any): Promise<DeadLetterRecord[]>;
  delete(id: string, tx?: any): Promise<void>;
}

export interface EvaluationRunRecord {
  id: string;
  promptVersionId: string;
  status: string;
  totalCases: number;
  createdAt: Date;
}

export interface EvaluationResultRecord {
  id: string;
  runId: string;
  testCaseId: string;
  passed: boolean;
  score?: number | null;
  details?: any | null;
  createdAt: Date;
}

export interface EvaluationRepository {
  createRun(run: EvaluationRunRecord, tx?: any): Promise<void>;
  getRun(id: string, tx?: any): Promise<EvaluationRunRecord | undefined>;
  createResult(result: EvaluationResultRecord, tx?: any): Promise<void>;
  getResultsByRun(runId: string, tx?: any): Promise<EvaluationResultRecord[]>;
}

export interface MetricRecord {
  id: string;
  name: string;
  value: number;
  tags?: any | null;
  timestamp: Date;
}

export interface MetricsRepository {
  create(metric: MetricRecord, tx?: any): Promise<void>;
  getByName(name: string, tx?: any): Promise<MetricRecord[]>;
  getByNameAndTimeRange(
    name: string,
    start: Date,
    end: Date,
    tx?: any
  ): Promise<MetricRecord[]>;
}

export interface JobRecord {
  id: string;
  queue: string;
  type: string;
  payload: any;
  payloadVersion: number;
  status: string;
  priority: number;
  idempotencyKey?: string | null;
  attempts: number;
  retryCount: number;
  maxRetries: number;
  lastError?: string | null;
  availableAt: Date;
  scheduledAt: Date;
  startedAt?: Date | null;
  completedAt?: Date | null;
  workerId?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface JobRepository {
  create(job: JobRecord, tx?: any): Promise<void>;
  get(id: string, tx?: any): Promise<JobRecord | undefined>;
  update(job: Partial<JobRecord> & { id: string }, tx?: any): Promise<void>;
  claimJob(jobId: string, workerId: string, tx?: any): Promise<boolean>;
  releaseJob(jobId: string, tx?: any): Promise<void>;
  completeJob(jobId: string, tx?: any): Promise<void>;
  failJob(jobId: string, error: string, tx?: any): Promise<void>;
  findByStatus(status: string, queue?: string, tx?: any): Promise<JobRecord[]>;
  findStaleJobs(heartbeatTimeoutMs: number, tx?: any): Promise<JobRecord[]>;
  findByKey(idempotencyKey: string, tx?: any): Promise<JobRecord | undefined>;
  deleteCompleted(olderThanMs: number, tx?: any): Promise<number>;
}
