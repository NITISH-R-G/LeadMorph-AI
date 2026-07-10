import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { DrizzleUnitOfWork } from "../../src/repositories/drizzle-unit-of-work.js";
import { DrizzleImportRepository } from "../../src/repositories/drizzle-import-repository.js";
import { DrizzleSessionRepository } from "../../src/repositories/drizzle-session-repository.js";
import * as schema from "../../src/schema/index.js";

describe("Transaction Integration", () => {
  let sqlite: Database.Database;
  let db: ReturnType<typeof drizzle>;
  let uow: DrizzleUnitOfWork;
  let importRepo: DrizzleImportRepository;
  let sessionRepo: DrizzleSessionRepository;

  beforeEach(() => {
    sqlite = new Database(":memory:");
    db = drizzle(sqlite, { schema });
    uow = new DrizzleUnitOfWork(db as any);
    importRepo = new DrizzleImportRepository(db as any);
    sessionRepo = new DrizzleSessionRepository(db as any);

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
      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY NOT NULL,
        import_id TEXT NOT NULL,
        status TEXT NOT NULL,
        resume_token TEXT,
        checkpoint_count INTEGER DEFAULT 0 NOT NULL,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      );
    `);
  });

  afterEach(() => {
    sqlite.close();
  });

  it("should commit multiple writes in a transaction", async () => {
    const now = new Date();

    await uow.execute(async (tx) => {
      await importRepo.create(
        {
          id: "import-tx-1",
          source: "csv-upload",
          status: "pending",
          createdAt: now,
          updatedAt: now
        },
        tx
      );

      await sessionRepo.create(
        {
          id: "session-tx-1",
          importId: "import-tx-1",
          status: "active",
          checkpointCount: 0,
          createdAt: now,
          updatedAt: now
        },
        tx
      );
    });

    const imported = await importRepo.get("import-tx-1");
    const session = await sessionRepo.get("session-tx-1");

    assert(imported);
    assert(session);
    assert.equal(session.importId, "import-tx-1");
  });

  it("should rollback all writes on error", async () => {
    const now = new Date();

    try {
      await uow.execute(async (tx) => {
        await importRepo.create(
          {
            id: "import-tx-2",
            source: "csv-upload",
            status: "pending",
            createdAt: now,
            updatedAt: now
          },
          tx
        );

        // Force an error to trigger rollback
        throw new Error("Simulated failure");
      });
    } catch {
      // Expected
    }

    const imported = await importRepo.get("import-tx-2");
    assert.equal(imported, undefined);
  });
});
