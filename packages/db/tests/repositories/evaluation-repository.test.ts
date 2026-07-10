import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { DrizzleEvaluationRepository } from "../../src/repositories/drizzle-evaluation-repository.js";
import {
  EvaluationRunRecord,
  EvaluationResultRecord
} from "../../src/repositories/interfaces.js";
import * as schema from "../../src/schema/index.js";

describe("DrizzleEvaluationRepository", () => {
  let sqlite: Database.Database;
  let db: ReturnType<typeof drizzle>;
  let repository: DrizzleEvaluationRepository;

  beforeEach(() => {
    sqlite = new Database(":memory:");
    db = drizzle(sqlite, { schema });
    repository = new DrizzleEvaluationRepository(db as any);

    sqlite.exec(`
      CREATE TABLE IF NOT EXISTS prompt_versions (
        id TEXT PRIMARY KEY NOT NULL,
        prompt_name TEXT NOT NULL,
        version INTEGER NOT NULL,
        template TEXT NOT NULL,
        metadata TEXT,
        created_at INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS evaluation_runs (
        id TEXT PRIMARY KEY NOT NULL,
        prompt_version_id TEXT NOT NULL,
        status TEXT NOT NULL,
        total_cases INTEGER NOT NULL,
        created_at INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS evaluation_results (
        id TEXT PRIMARY KEY NOT NULL,
        run_id TEXT NOT NULL,
        test_case_id TEXT NOT NULL,
        passed INTEGER NOT NULL,
        score REAL,
        details TEXT,
        created_at INTEGER NOT NULL
      );
    `);

    const createdAt = Date.now();
    sqlite.exec(`
      INSERT INTO prompt_versions (id, prompt_name, version, template, created_at)
      VALUES ('pv-1', 'test-prompt', 1, 'template', ${createdAt});
    `);
  });

  afterEach(() => {
    sqlite.close();
  });

  it("should create and retrieve an evaluation run", async () => {
    const run: EvaluationRunRecord = {
      id: "run-1",
      promptVersionId: "pv-1",
      status: "completed",
      totalCases: 10,
      createdAt: new Date()
    };

    await repository.createRun(run);
    const retrieved = await repository.getRun("run-1");

    assert.ok(retrieved);
    assert.equal(retrieved.id, "run-1");
    assert.equal(retrieved.totalCases, 10);
  });

  it("should create and retrieve evaluation results", async () => {
    const run: EvaluationRunRecord = {
      id: "run-2",
      promptVersionId: "pv-1",
      status: "completed",
      totalCases: 2,
      createdAt: new Date()
    };
    await repository.createRun(run);

    const result1: EvaluationResultRecord = {
      id: "res-1",
      runId: "run-2",
      testCaseId: "tc-1",
      passed: true,
      score: 0.95,
      createdAt: new Date()
    };
    const result2: EvaluationResultRecord = {
      id: "res-2",
      runId: "run-2",
      testCaseId: "tc-2",
      passed: false,
      score: 0.45,
      createdAt: new Date()
    };

    await repository.createResult(result1);
    await repository.createResult(result2);

    const results = await repository.getResultsByRun("run-2");
    assert.equal(results.length, 2);
    assert.equal(results[0].passed, true);
    assert.equal(results[1].passed, false);
  });

  it("should return empty array for non-existent run results", async () => {
    const results = await repository.getResultsByRun("non-existent-run");
    assert.equal(results.length, 0);
  });

  it("should return undefined for non-existent run", async () => {
    const run = await repository.getRun("non-existent");
    assert.equal(run, undefined);
  });

  it("should throw on duplicate run ID creation", async () => {
    const run: EvaluationRunRecord = {
      id: "dup-run",
      promptVersionId: "pv-1",
      status: "pending",
      totalCases: 5,
      createdAt: new Date()
    };

    await repository.createRun(run);
    await assert.rejects(() => repository.createRun(run), {
      code: "SQLITE_CONSTRAINT_PRIMARYKEY"
    });
  });

  it("should throw on duplicate result ID creation", async () => {
    const run: EvaluationRunRecord = {
      id: "run-dup",
      promptVersionId: "pv-1",
      status: "completed",
      totalCases: 1,
      createdAt: new Date()
    };
    await repository.createRun(run);

    const result: EvaluationResultRecord = {
      id: "res-dup",
      runId: "run-dup",
      testCaseId: "tc-1",
      passed: true,
      createdAt: new Date()
    };

    await repository.createResult(result);
    await assert.rejects(() => repository.createResult(result), {
      code: "SQLITE_CONSTRAINT_PRIMARYKEY"
    });
  });
});
