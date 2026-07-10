import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { MetricsCollector } from "../../src/observability/metrics-collector.js";
import {
  DefaultEventEmitter,
  makeEvent
} from "../../src/reliability/events.js";
import { MockClock } from "../../src/reliability/clock.js";

function makeCollector() {
  const clock = new MockClock(1_000_000);
  const emitter = new DefaultEventEmitter();
  const collector = new MetricsCollector(clock);
  collector.subscribe(emitter);
  return { collector, emitter, clock };
}

describe("MetricsCollector — counters", () => {
  it("increments imports.started on SessionStarted", () => {
    const { collector, emitter } = makeCollector();
    emitter.emit(makeEvent("SessionStarted", { sessionId: "s1" }));
    assert.equal(collector.snapshot().counters["imports.started"], 1);
  });

  it("increments imports.completed on SessionCompleted", () => {
    const { collector, emitter } = makeCollector();
    emitter.emit(makeEvent("SessionCompleted", { sessionId: "s1" }));
    assert.equal(collector.snapshot().counters["imports.completed"], 1);
  });

  it("increments imports.cancelled on SessionCancelled", () => {
    const { collector, emitter } = makeCollector();
    emitter.emit(makeEvent("SessionCancelled", { sessionId: "s1" }));
    assert.equal(collector.snapshot().counters["imports.cancelled"], 1);
  });

  it("increments imports.failed on SessionFailed", () => {
    const { collector, emitter } = makeCollector();
    emitter.emit(makeEvent("SessionFailed", { sessionId: "s1" }));
    assert.equal(collector.snapshot().counters["imports.failed"], 1);
  });

  it("increments batches.started / batches.succeeded / batches.failed", () => {
    const { collector, emitter } = makeCollector();
    emitter.emit(makeEvent("BatchStarted", { batchId: "b1" }));
    emitter.emit(makeEvent("BatchSucceeded", { batchId: "b1" }));
    emitter.emit(makeEvent("BatchFailed", { batchId: "b2" }));
    const snap = collector.snapshot().counters;
    assert.equal(snap["batches.started"], 1);
    assert.equal(snap["batches.succeeded"], 1);
    assert.equal(snap["batches.failed"], 1);
  });

  it("increments retries.scheduled on RetryScheduled", () => {
    const { collector, emitter } = makeCollector();
    emitter.emit(
      makeEvent("RetryScheduled", {
        data: { attempt: 1, maxAttempts: 3, delayMs: 500 }
      })
    );
    assert.equal(collector.snapshot().counters["retries.scheduled"], 1);
  });

  it("increments circuit.opened / circuit.closed on transitions", () => {
    const { collector, emitter } = makeCollector();
    emitter.emit(makeEvent("CircuitOpened", { data: { provider: "Gemini" } }));
    emitter.emit(makeEvent("CircuitClosed", { data: { provider: "Gemini" } }));
    const snap = collector.snapshot().counters;
    assert.equal(snap["circuit.opened"], 1);
    assert.equal(snap["circuit.closed"], 1);
  });

  it("increments dlq.enqueued on DeadLetterEnqueued", () => {
    const { collector, emitter } = makeCollector();
    emitter.emit(makeEvent("DeadLetterEnqueued", { batchId: "b1" }));
    assert.equal(collector.snapshot().counters["dlq.enqueued"], 1);
  });

  it("increments duplicates.detected on DuplicateDetected", () => {
    const { collector, emitter } = makeCollector();
    emitter.emit(
      makeEvent("DuplicateDetected", { data: { originalSessionId: "s0" } })
    );
    assert.equal(collector.snapshot().counters["duplicates.detected"], 1);
  });
});

describe("MetricsCollector — snapshot immutability", () => {
  it("snapshot() returns a frozen counter object that cannot mutate internal state", () => {
    const { collector, emitter } = makeCollector();
    emitter.emit(makeEvent("SessionStarted"));
    const snap1 = collector.snapshot();
    // Emitting another event should NOT affect the already-taken snapshot
    emitter.emit(makeEvent("SessionStarted"));
    const snap2 = collector.snapshot();
    assert.equal(snap1.counters["imports.started"], 1);
    assert.equal(snap2.counters["imports.started"], 2);
  });

  it("snapshot() includes collectedAt from the clock", () => {
    const clock = new MockClock(42_000_000);
    const emitter = new DefaultEventEmitter();
    const collector = new MetricsCollector(clock);
    collector.subscribe(emitter);
    const snap = collector.snapshot();
    assert.equal(snap.collectedAt, new Date(42_000_000).toISOString());
  });
});

describe("MetricsCollector — idempotent subscribe/teardown", () => {
  it("subscribe() twice does not double-count events", () => {
    const emitter = new DefaultEventEmitter();
    const collector = new MetricsCollector();
    collector.subscribe(emitter);
    collector.subscribe(emitter); // idempotent
    emitter.emit(makeEvent("SessionStarted"));
    assert.equal(collector.snapshot().counters["imports.started"], 1); // not 2
  });

  it("teardown() stops event processing", () => {
    const emitter = new DefaultEventEmitter();
    const collector = new MetricsCollector();
    collector.subscribe(emitter);
    emitter.emit(makeEvent("SessionStarted"));
    collector.teardown(emitter);
    emitter.emit(makeEvent("SessionStarted"));
    assert.equal(collector.snapshot().counters["imports.started"], 1); // stopped after teardown
  });

  it("teardown() safe to call multiple times", () => {
    const emitter = new DefaultEventEmitter();
    const collector = new MetricsCollector();
    collector.subscribe(emitter);
    assert.doesNotThrow(() => {
      collector.teardown(emitter);
      collector.teardown(emitter);
    });
  });
});

describe("MetricsCollector — histogram", () => {
  it("records batch latency bucket correctly", () => {
    const { collector, emitter } = makeCollector();
    emitter.emit(makeEvent("BatchSucceeded", { data: { latencyMs: 75 } }));
    const hist = collector.snapshot().histograms["batch.latency_ms"];
    assert.equal(hist.count, 1);
    assert.equal(hist.min, 75);
    assert.equal(hist.max, 75);
    assert.equal(hist.sum, 75);
    // 75 fits in the ≤100 bucket
    assert.ok(hist.buckets[100] >= 1);
    // 75 does NOT fit in the ≤50 bucket
    assert.equal(hist.buckets[50], 0);
  });

  it("histogram accumulates multiple observations", () => {
    const { collector, emitter } = makeCollector();
    emitter.emit(makeEvent("BatchSucceeded", { data: { latencyMs: 20 } }));
    emitter.emit(makeEvent("BatchSucceeded", { data: { latencyMs: 200 } }));
    const hist = collector.snapshot().histograms["batch.latency_ms"];
    assert.equal(hist.count, 2);
    assert.equal(hist.min, 20);
    assert.equal(hist.max, 200);
    assert.equal(hist.sum, 220);
  });
});
