import { eq } from "drizzle-orm";
import { BaseSQLiteDatabase } from "drizzle-orm/sqlite-core";
import { evaluationRuns, evaluationResults } from "../schema/evaluations.js";
import {
  EvaluationRepository,
  EvaluationRunRecord,
  EvaluationResultRecord
} from "./interfaces.js";

export class DrizzleEvaluationRepository implements EvaluationRepository {
  constructor(private readonly db: BaseSQLiteDatabase<any, any>) {}

  async createRun(run: EvaluationRunRecord, tx?: any): Promise<void> {
    const db = tx || this.db;
    await db.insert(evaluationRuns).values({
      id: run.id,
      promptVersionId: run.promptVersionId,
      status: run.status,
      totalCases: run.totalCases,
      createdAt: run.createdAt
    });
  }

  async getRun(id: string, tx?: any): Promise<EvaluationRunRecord | undefined> {
    const db = tx || this.db;
    const result = await db
      .select()
      .from(evaluationRuns)
      .where(eq(evaluationRuns.id, id))
      .get();
    if (!result) return undefined;

    return {
      id: result.id,
      promptVersionId: result.promptVersionId,
      status: result.status,
      totalCases: result.totalCases,
      createdAt: result.createdAt
    };
  }

  async createResult(result: EvaluationResultRecord, tx?: any): Promise<void> {
    const db = tx || this.db;
    await db.insert(evaluationResults).values({
      id: result.id,
      runId: result.runId,
      testCaseId: result.testCaseId,
      passed: result.passed,
      score: result.score ?? null,
      details: result.details ?? null,
      createdAt: result.createdAt
    });
  }

  async getResultsByRun(
    runId: string,
    tx?: any
  ): Promise<EvaluationResultRecord[]> {
    const db = tx || this.db;
    const results = await db
      .select()
      .from(evaluationResults)
      .where(eq(evaluationResults.runId, runId))
      .all();

    return results.map((r: any) => ({
      id: r.id,
      runId: r.runId,
      testCaseId: r.testCaseId,
      passed: r.passed,
      score: r.score,
      details: r.details,
      createdAt: r.createdAt
    }));
  }
}
