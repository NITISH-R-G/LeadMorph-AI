import { eq, and, lte } from "drizzle-orm";
import { BaseSQLiteDatabase } from "drizzle-orm/sqlite-core";
import { jobs } from "../schema/jobs.js";
import { JobRepository, JobRecord } from "./interfaces.js";

export class DrizzleJobRepository implements JobRepository {
  constructor(private readonly db: BaseSQLiteDatabase<any, any>) {}

  async create(job: JobRecord, tx?: any): Promise<void> {
    const db = tx || this.db;
    await db.insert(jobs).values({
      id: job.id,
      queue: job.queue,
      type: job.type,
      payload: job.payload,
      payloadVersion: job.payloadVersion,
      status: job.status,
      priority: job.priority,
      idempotencyKey: job.idempotencyKey ?? null,
      attempts: job.attempts,
      retryCount: job.retryCount,
      maxRetries: job.maxRetries,
      lastError: job.lastError ?? null,
      availableAt: job.availableAt,
      scheduledAt: job.scheduledAt,
      startedAt: job.startedAt ?? null,
      completedAt: job.completedAt ?? null,
      workerId: job.workerId ?? null,
      createdAt: job.createdAt,
      updatedAt: job.updatedAt
    });
  }

  async get(id: string, tx?: any): Promise<JobRecord | undefined> {
    const db = tx || this.db;
    const result = await db.select().from(jobs).where(eq(jobs.id, id)).get();
    if (!result) return undefined;
    return this.mapToRecord(result);
  }

  async update(
    job: Partial<JobRecord> & { id: string },
    tx?: any
  ): Promise<void> {
    const db = tx || this.db;
    const { id, ...updateData } = job;
    await db.update(jobs).set(updateData).where(eq(jobs.id, id));
  }

  async claimJob(jobId: string, workerId: string, tx?: any): Promise<boolean> {
    const db = tx || this.db;
    const now = new Date();
    const result = await db
      .update(jobs)
      .set({
        status: "claimed",
        workerId,
        startedAt: now,
        updatedAt: now
      })
      .where(
        and(
          eq(jobs.id, jobId),
          eq(jobs.status, "queued"),
          lte(jobs.availableAt, now)
        )
      );
    return result.changes > 0;
  }

  async releaseJob(jobId: string, tx?: any): Promise<void> {
    const db = tx || this.db;
    await db
      .update(jobs)
      .set({
        status: "queued",
        workerId: null,
        startedAt: null,
        updatedAt: new Date()
      })
      .where(eq(jobs.id, jobId));
  }

  async completeJob(jobId: string, tx?: any): Promise<void> {
    const db = tx || this.db;
    await db
      .update(jobs)
      .set({
        status: "completed",
        completedAt: new Date(),
        updatedAt: new Date()
      })
      .where(eq(jobs.id, jobId));
  }

  async failJob(jobId: string, error: string, tx?: any): Promise<void> {
    const db = tx || this.db;
    await db
      .update(jobs)
      .set({
        status: "failed",
        lastError: error,
        updatedAt: new Date()
      })
      .where(eq(jobs.id, jobId));
  }

  async findByStatus(
    status: string,
    queue?: string,
    tx?: any
  ): Promise<JobRecord[]> {
    const db = tx || this.db;
    const conditions = [eq(jobs.status, status)];
    if (queue) conditions.push(eq(jobs.queue, queue));

    const results = await db
      .select()
      .from(jobs)
      .where(and(...conditions))
      .all();
    return results.map(this.mapToRecord);
  }

  async findStaleJobs(
    heartbeatTimeoutMs: number,
    tx?: any
  ): Promise<JobRecord[]> {
    const db = tx || this.db;
    const cutoff = new Date(Date.now() - heartbeatTimeoutMs);
    const results = await db
      .select()
      .from(jobs)
      .where(and(eq(jobs.status, "running"), lte(jobs.updatedAt, cutoff)))
      .all();
    return results.map(this.mapToRecord);
  }

  async findByKey(
    idempotencyKey: string,
    tx?: any
  ): Promise<JobRecord | undefined> {
    const db = tx || this.db;
    const result = await db
      .select()
      .from(jobs)
      .where(eq(jobs.idempotencyKey, idempotencyKey))
      .get();
    if (!result) return undefined;
    return this.mapToRecord(result);
  }

  async deleteCompleted(olderThanMs: number, tx?: any): Promise<number> {
    const db = tx || this.db;
    const cutoff = new Date(Date.now() - olderThanMs);
    const result = await db
      .delete(jobs)
      .where(and(eq(jobs.status, "completed"), lte(jobs.completedAt, cutoff)));
    return result.changes;
  }

  private mapToRecord(row: any): JobRecord {
    return {
      id: row.id,
      queue: row.queue,
      type: row.type,
      payload: row.payload,
      payloadVersion: row.payloadVersion,
      status: row.status,
      priority: row.priority,
      idempotencyKey: row.idempotencyKey,
      attempts: row.attempts,
      retryCount: row.retryCount,
      maxRetries: row.maxRetries,
      lastError: row.lastError,
      availableAt: row.availableAt,
      scheduledAt: row.scheduledAt,
      startedAt: row.startedAt,
      completedAt: row.completedAt,
      workerId: row.workerId,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt
    };
  }
}
