import { sql } from "drizzle-orm";
import { BaseSQLiteDatabase } from "drizzle-orm/sqlite-core";
import { UnitOfWork } from "./interfaces.js";

export class DrizzleUnitOfWork implements UnitOfWork {
  constructor(private readonly db: BaseSQLiteDatabase<any, any>) {}

  async execute<T>(fn: (tx: any) => Promise<T>): Promise<T> {
    this.db.run(sql`BEGIN`);
    try {
      const result = await fn(this.db);
      this.db.run(sql`COMMIT`);
      return result;
    } catch (e) {
      this.db.run(sql`ROLLBACK`);
      throw e;
    }
  }
}
