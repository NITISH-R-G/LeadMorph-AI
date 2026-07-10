import { describe, it, afterEach } from "node:test";
import assert from "node:assert";
import { createRuntime } from "../../src/runtime/factory.js";

describe("Runtime Lifecycle", () => {
  let runtime: ReturnType<typeof createRuntime>;

  afterEach(async () => {
    if (runtime) {
      await runtime.stop();
    }
  });

  it("should start and stop cleanly", async () => {
    runtime = createRuntime({ dbPath: ":memory:" });

    await runtime.start();
    assert(runtime.context);
    assert(runtime.context.db);
    assert(runtime.context.repositories.imports);

    await runtime.stop();
  });

  it("should provide access to all repositories", async () => {
    runtime = createRuntime({ dbPath: ":memory:" });
    await runtime.start();

    const { repositories } = runtime.context;
    assert(repositories.imports);
    assert(repositories.sessions);
    assert(repositories.checkpoints);
    assert(repositories.deadLetters);
    assert(repositories.evaluations);
    assert(repositories.metrics);
    assert(repositories.uow);
  });

  it("should provide observability dependencies", async () => {
    runtime = createRuntime({ dbPath: ":memory:" });
    await runtime.start();

    const { observability } = runtime.context;
    assert(observability.eventBus);
    assert(observability.metrics);
    assert(observability.tracer);
    assert(observability.logger);
  });
});
