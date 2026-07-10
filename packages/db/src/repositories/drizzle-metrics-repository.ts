import { eq, and, gte, lte } from "drizzle-orm";
import { BaseSQLiteDatabase } from "drizzle-orm/sqlite-core";
import { metrics } from "../schema/metrics.js";
import { MetricsRepository, MetricRecord } from "./interfaces.js";

export class DrizzleMetricsRepository implements MetricsRepository {
  constructor(private readonly db: BaseSQLiteDatabase<any, any>) {}

  async create(metric: MetricRecord, tx?: any): Promise<void> {
    const db = tx || this.db;
    await db.insert(metrics).values({
      id: metric.id,
      name: metric.name,
      value: metric.value,
      tags: metric.tags ?? null,
      timestamp: metric.timestamp
    });
  }

  async getByName(name: string, tx?: any): Promise<MetricRecord[]> {
    const db = tx || this.db;
    const results = await db
      .select()
      .from(metrics)
      .where(eq(metrics.name, name))
      .all();

    return results.map((r: any) => ({
      id: r.id,
      name: r.name,
      value: r.value,
      tags: r.tags,
      timestamp: r.timestamp
    }));
  }

  async getByNameAndTimeRange(
    name: string,
    start: Date,
    end: Date,
    tx?: any
  ): Promise<MetricRecord[]> {
    const db = tx || this.db;
    const results = await db
      .select()
      .from(metrics)
      .where(
        and(
          eq(metrics.name, name),
          gte(metrics.timestamp, start),
          lte(metrics.timestamp, end)
        )
      )
      .all();

    return results.map((r: any) => ({
      id: r.id,
      name: r.name,
      value: r.value,
      tags: r.tags,
      timestamp: r.timestamp
    }));
  }
}
