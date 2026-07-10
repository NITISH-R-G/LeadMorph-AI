import { describe, it, afterEach } from "node:test";
import assert from "node:assert";
import { createRuntime } from "../../src/runtime/factory.js";

describe("Runtime Lifecycle", () => {
  let runtime: ReturnType<typeof createRuntime>;

  afterEach(async () => {
    if (runtime) {
      await runtime.stop();
    }
    runtime = undefined as any;
  });

  it("should start and stop cleanly", async () => {
    runtime = createRuntime({ dbPath: ":memory:" });

    await runtime.start();
    assert.ok(runtime.context);
    assert.ok(runtime.context.db);
    assert.ok(runtime.context.repositories.imports);

    await runtime.stop();
  });

  it("should provide access to all repositories", async () => {
    runtime = createRuntime({ dbPath: ":memory:" });
    await runtime.start();

    const { repositories } = runtime.context;
    assert.ok(repositories.imports);
    assert.ok(repositories.sessions);
    assert.ok(repositories.checkpoints);
    assert.ok(repositories.deadLetters);
    assert.ok(repositories.evaluations);
    assert.ok(repositories.metrics);
    assert.ok(repositories.uow);
  });

  it("should provide observability dependencies", async () => {
    runtime = createRuntime({ dbPath: ":memory:" });
    await runtime.start();

    const { observability } = runtime.context;
    assert.ok(observability.eventBus);
    assert.ok(observability.metrics);
    assert.ok(observability.tracer);
    assert.ok(observability.logger);
  });

  it("should provide reliability dependencies", async () => {
    runtime = createRuntime({ dbPath: ":memory:" });
    await runtime.start();

    const { reliability } = runtime.context;
    assert.ok(reliability.circuitBreaker);
    assert.ok(reliability.clock);
  });
});
