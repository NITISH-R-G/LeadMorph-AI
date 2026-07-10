/**
 * deduplication.ts — LM-020
 *
 * SHA-256 whole-file duplicate detection with configurable TTL.
 * Uses Node.js built-in crypto — no external dependencies.
 */

import { createHash } from "node:crypto";
import { type Clock, systemClock } from "./clock.js";

export interface DuplicateEntry {
  sessionId: string;
  uploadedAt: number; // epoch ms
}

export interface DeduplicationConfig {
  /** TTL in minutes before a hash expires and can be re-uploaded */
  ttlMinutes: number;
}

const DEFAULT_CONFIG: DeduplicationConfig = { ttlMinutes: 60 };

export class DeduplicationStore {
  private store = new Map<string, DuplicateEntry>();
  private readonly ttlMs: number;
  private readonly clock: Clock;

  constructor(
    config: DeduplicationConfig = DEFAULT_CONFIG,
    clock: Clock = systemClock
  ) {
    this.ttlMs = config.ttlMinutes * 60 * 1_000;
    this.clock = clock;
  }

  /** Compute SHA-256 of raw CSV content (Buffer or string). */
  static hash(content: Buffer | string): string {
    return createHash("sha256")
      .update(typeof content === "string" ? content : content)
      .digest("hex");
  }

  /**
   * Check if a hash is a recent duplicate.
   * Returns the original session ID if duplicate, undefined otherwise.
   */
  isDuplicate(hash: string): { sessionId: string } | undefined {
    const entry = this.store.get(hash);
    if (!entry) return undefined;

    const expired = this.clock.nowMs() - entry.uploadedAt > this.ttlMs;
    if (expired) {
      this.store.delete(hash);
      return undefined;
    }

    return { sessionId: entry.sessionId };
  }

  /**
   * Register a hash as belonging to a session.
   * Call this after a session is successfully created.
   */
  register(hash: string, sessionId: string): void {
    this.store.set(hash, { sessionId, uploadedAt: this.clock.nowMs() });
  }

  /** Remove a hash (e.g., when a session is cancelled or failed). */
  remove(hash: string): void {
    this.store.delete(hash);
  }

  /** Purge all expired entries. */
  purgeExpired(): number {
    const now = this.clock.nowMs();
    let purged = 0;
    for (const [hash, entry] of this.store) {
      if (now - entry.uploadedAt > this.ttlMs) {
        this.store.delete(hash);
        purged++;
      }
    }
    return purged;
  }
}

export const globalDeduplicationStore = new DeduplicationStore();
