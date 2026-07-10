/**
 * retry.ts — LM-020
 *
 * Exponential backoff with full jitter.
 * Uses RetryClassifier to decide which errors warrant a retry.
 */

import { RetryClassifier } from "./errors.js";
import type { ReliabilityEventEmitter } from "./events.js";
import { makeEvent } from "./events.js";
import { type Clock, systemClock } from "./clock.js";

export interface RetryPolicy {
  /** Maximum number of attempts (including the first) */
  maxAttempts: number;
  /** Base delay in ms before the first retry */
  baseDelayMs: number;
  /** Maximum cap for any individual delay */
  maxDelayMs: number;
  /** Enable full jitter (randomises delay between 0 and computed cap) */
  jitter: boolean;
}

export const DEFAULT_RETRY_POLICY: RetryPolicy = {
  maxAttempts: 3,
  baseDelayMs: 500,
  maxDelayMs: 10_000,
  jitter: true
};

function computeDelay(attempt: number, policy: RetryPolicy): number {
  // Exponential: baseDelay * 2^(attempt-1)
  const exponential = policy.baseDelayMs * Math.pow(2, attempt - 1);
  const capped = Math.min(exponential, policy.maxDelayMs);
  if (policy.jitter) {
    // Full jitter: random in [0, capped]
    return Math.random() * capped;
  }
  return capped;
}

export interface RetryContext {
  sessionId?: string;
  batchId?: string;
  emitter?: ReliabilityEventEmitter;
  clock?: Clock;
}

/**
 * Executes fn with the given retry policy.
 * Only retries errors that RetryClassifier marks as retryable.
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  policy: RetryPolicy = DEFAULT_RETRY_POLICY,
  ctx: RetryContext = {}
): Promise<T> {
  const clock = ctx.clock ?? systemClock;
  let lastError: unknown;

  for (let attempt = 1; attempt <= policy.maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;

      const classification = RetryClassifier.classify(err);

      if (classification === "fatal" || attempt === policy.maxAttempts) {
        throw err;
      }

      const delayMs = computeDelay(attempt, policy);

      ctx.emitter?.emit(
        makeEvent("RetryScheduled", {
          sessionId: ctx.sessionId,
          batchId: ctx.batchId,
          data: {
            attempt,
            maxAttempts: policy.maxAttempts,
            delayMs: Math.round(delayMs),
            errorName: err instanceof Error ? err.name : "UnknownError",
            errorMessage: err instanceof Error ? err.message : String(err)
          }
        })
      );

      await clock.sleep(delayMs);
    }
  }

  throw lastError;
}
