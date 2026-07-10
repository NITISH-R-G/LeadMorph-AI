import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { DrizzleImportRepository } from "../../src/repositories/drizzle-import-repository.js";
import { ImportRecord } from "../../src/repositories/interfaces.js";
import * as schema from "../../src/schema/index.js";

describe("DrizzleImportRepository", () => {
  let sqlite: Database.Database;
  let db: ReturnType<typeof drizzle>;
  let repository: DrizzleImportRepository;

  beforeEach(() => {
    sqlite = new Database(":memory:");
    db = drizzle(sqlite, { schema });
    repository = new DrizzleImportRepository(db as any);

    sqlite.exec(`
      CREATE TABLE IF NOT EXISTS imports (
        id TEXT PRIMARY KEY NOT NULL,
        source TEXT NOT NULL,
        status TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        total_records INTEGER,
        processed_records INTEGER,
        error_records INTEGER,
        mapped_records INTEGER,
        preview_model TEXT
      );
    `);
  });

  afterEach(() => {
    sqlite.close();
  });

  it("should create and retrieve an import", async () => {
    const importRecord: ImportRecord = {
      id: "test-1",
      source: "csv-upload",
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date()
    };

    await repository.create(importRecord);
    const retrieved = await repository.get("test-1");

    assert.ok(retrieved);
    assert.equal(retrieved.id, "test-1");
    assert.equal(retrieved.source, "csv-upload");
    assert.equal(retrieved.status, "pending");
  });

  it("should update an import", async () => {
    const importRecord: ImportRecord = {
      id: "test-2",
      source: "csv-upload",
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date()
    };

    await repository.create(importRecord);
    await repository.update({ id: "test-2", status: "processing" });
    const retrieved = await repository.get("test-2");

    assert.ok(retrieved);
    assert.equal(retrieved.status, "processing");
  });

  it("should return undefined for non-existent import", async () => {
    const retrieved = await repository.get("non-existent");
    assert.equal(retrieved, undefined);
  });

  it("should throw on duplicate ID creation", async () => {
    const importRecord: ImportRecord = {
      id: "dup-1",
      source: "csv-upload",
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date()
    };

    await repository.create(importRecord);
    await assert.rejects(() => repository.create(importRecord), {
      code: "SQLITE_CONSTRAINT_PRIMARYKEY"
    });
  });
});
