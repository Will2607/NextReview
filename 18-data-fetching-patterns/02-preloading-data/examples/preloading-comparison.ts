// Standalone script (tsx). No React, no Next.js.
// wait() is simulated I/O via setTimeout — not production RTT.
// Store and product already have their ids; neither needs the other's JSON.
// Run strategies one after another so timing windows do not overlap.

type PageSnapshot = {
  store: string;
  product: string;
};

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function getStore(): Promise<string> {
  await wait(400);
  return "Downtown";
}

async function getProduct(): Promise<string> {
  await wait(500);
  return "Keyboard";
}

function snapshotsMatch(left: PageSnapshot, right: PageSnapshot): boolean {
  return left.store === right.store && left.product === right.product;
}

async function withoutPreloading(): Promise<PageSnapshot> {
  // Late product start: ~400 + 500 ms illustrated.
  const store = await getStore();
  const product = await getProduct();
  return { store, product };
}

async function withPreloading(): Promise<PageSnapshot> {
  // Product I/O starts before store is awaited; consume the same Promise.
  const productPromise = getProduct();
  void productPromise.catch(() => undefined);
  const store = await getStore();
  const product = await productPromise;
  return { store, product };
}

async function withParallelFetching(): Promise<PageSnapshot> {
  // Same overlap as explicit preload, joined in one place (~max 400, 500).
  const [store, product] = await Promise.all([getStore(), getProduct()]);
  return { store, product };
}

async function main(): Promise<void> {
  const lateStarted = performance.now();
  const lateResult = await withoutPreloading();
  const lateMs = performance.now() - lateStarted;

  const preloadStarted = performance.now();
  const preloadResult = await withPreloading();
  const preloadMs = performance.now() - preloadStarted;

  const parallelStarted = performance.now();
  const parallelResult = await withParallelFetching();
  const parallelMs = performance.now() - parallelStarted;

  const savedMs = lateMs - preloadMs;
  const reductionPercent = (savedMs / lateMs) * 100;
  const equivalent =
    snapshotsMatch(lateResult, preloadResult) &&
    snapshotsMatch(preloadResult, parallelResult);

  console.log(`Without preloading execution time: ${lateMs.toFixed(0)} ms`);
  console.log(`With preloading execution time: ${preloadMs.toFixed(0)} ms`);
  console.log(`Parallel fetching execution time: ${parallelMs.toFixed(0)} ms`);
  console.log(`Time saved compared with late fetching: ${savedMs.toFixed(0)} ms`);
  console.log(`Elapsed time reduction: ${reductionPercent.toFixed(1)}%`);
  console.log(`Equivalent data across strategies: ${equivalent}`);
  console.log(
    "Illustrative ~900 vs ~500 ms; preload ≈ Promise.all, not a network benchmark."
  );
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown failure";
  console.error(`preloading-comparison failed: ${message}`);
  process.exitCode = 1;
});
