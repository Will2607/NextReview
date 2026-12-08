/**
 * Learning objective: synchronous work runs first; Promise/queueMicrotask
 * jobs run before a setTimeout macrotask; await yields while a delay is
 * pending. Timer order is not a substitute for real I/O.
 */

function delay(milliseconds: number): Promise<void> {
  // Timer threshold only. Not filesystem or network completion.
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

function boundedChecksum(iterations: number): number {
  // Tiny CPU loop on the main thread. async would not move it elsewhere.
  let total = 0;
  for (let index = 0; index < iterations; index += 1) {
    total += index;
  }
  return total;
}

export async function demonstrateExecutionOrder(): Promise<void> {
  const record = (label: string): void => {
    console.info(label);
  };

  record("synchronous: start");

  void Promise.resolve().then(() => {
    record("microtask: Promise.then");
  });

  queueMicrotask(() => {
    record("microtask: queueMicrotask");
  });

  setTimeout(() => {
    record("macrotask: setTimeout");
  }, 0);

  record("synchronous: before await");
  await Promise.resolve();
  record("continuation: after await Promise.resolve");

  await delay(0);
  record("continuation: after awaited setTimeout(0)");
}

export async function demonstrateAsyncWaiting(): Promise<void> {
  console.info("async waiting: before delay");
  const checksum = boundedChecksum(20_000);
  console.info(`async waiting: bounded checksum ${checksum}`);
  await delay(25);
  console.info("async waiting: after delay");
}

// Guaranteed here: both "synchronous:" lines print before microtasks;
// both microtasks print before "macrotask: setTimeout"; the awaited
// Promise.resolve continuation runs after those scheduled microtasks.
// Relative order of Promise.then vs queueMicrotask follows registration
// in this file but is not a law for nextTick, setImmediate, or CJS vs ESM.
// Expected: labels in that educational order, then waiting messages.
// Limitation: do not assert exact millisecond timing.

const invokedDirectly = process.argv.some((argument) =>
  argument.endsWith("event-loop.ts")
);

if (invokedDirectly) {
  void (async () => {
    await demonstrateExecutionOrder();
    await demonstrateAsyncWaiting();
  })();
}
