import { sql } from "drizzle-orm";
import { BaseSQLiteDatabase } from "drizzle-orm/sqlite-core";
import { UnitOfWork } from "./interfaces.js";

export class DrizzleUnitOfWork implements UnitOfWork {
  constructor(private readonly db: BaseSQLiteDatabase<any, any>) {}

  async execute<T>(fn: (tx: any) => Promise<T>): Promise<T> {
    // better-sqlite3 is synchronous and single-connection.
    // drizzle-orm's transaction wrapper doesn't support async callbacks,
    // so we manage the transaction lifecycle manually via raw SQL.
    // All better-sqlite3 operations execute synchronously within the
    // async callback, so they run inside the transaction scope.
    this.db.run(sql`BEGIN`);
    try {
      const result = await fn(this.db);
      this.db.run(sql`COMMIT`);
      return result;
    } catch (error) {
      this.db.run(sql`ROLLBACK`);
      throw error;
    }
  }
}
