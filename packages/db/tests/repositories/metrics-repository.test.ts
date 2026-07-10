import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { DrizzleMetricsRepository } from "../../src/repositories/drizzle-metrics-repository.js";
import { MetricRecord } from "../../src/repositories/interfaces.js";
import * as schema from "../../src/schema/index.js";

describe("DrizzleMetricsRepository", () => {
  let sqlite: Database.Database;
  let db: ReturnType<typeof drizzle>;
  let repository: DrizzleMetricsRepository;

  beforeEach(() => {
    sqlite = new Database(":memory:");
    db = drizzle(sqlite, { schema });
    repository = new DrizzleMetricsRepository(db as any);

    sqlite.exec(`
      CREATE TABLE IF NOT EXISTS metrics (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        value REAL NOT NULL,
        tags TEXT,
        timestamp INTEGER NOT NULL
      );
    `);
  });

  afterEach(() => {
    sqlite.close();
  });

  it("should create and retrieve a metric by name", async () => {
    const metric: MetricRecord = {
      id: "metric-1",
      name: "batch.latency",
      value: 2.5,
      timestamp: new Date()
    };

    await repository.create(metric);
    const results = await repository.getByName("batch.latency");

    assert.equal(results.length, 1);
    assert.equal(results[0].id, "metric-1");
    assert.equal(results[0].value, 2.5);
  });

  it("should retrieve metrics by name and time range", async () => {
    const now = new Date();
    const metric1: MetricRecord = {
      id: "metric-2",
      name: "batch.latency",
      value: 1.0,
      timestamp: new Date(now.getTime() - 10000)
    };
    const metric2: MetricRecord = {
      id: "metric-3",
      name: "batch.latency",
      value: 2.0,
      timestamp: now
    };
    const metric3: MetricRecord = {
      id: "metric-4",
      name: "batch.latency",
      value: 3.0,
      timestamp: new Date(now.getTime() + 10000)
    };

    await repository.create(metric1);
    await repository.create(metric2);
    await repository.create(metric3);

    const results = await repository.getByNameAndTimeRange(
      "batch.latency",
      new Date(now.getTime() - 5000),
      new Date(now.getTime() + 5000)
    );

    assert.equal(results.length, 1);
    assert.equal(results[0].id, "metric-3");
  });

  it("should return empty array for non-existent metric name", async () => {
    const results = await repository.getByName("non-existent");
    assert.equal(results.length, 0);
  });

  it("should throw on duplicate ID creation", async () => {
    const metric: MetricRecord = {
      id: "dup-metric",
      name: "batch.latency",
      value: 1.0,
      timestamp: new Date()
    };

    await repository.create(metric);
    await assert.rejects(() => repository.create(metric), {
      code: "SQLITE_CONSTRAINT_PRIMARYKEY"
    });
  });
});
