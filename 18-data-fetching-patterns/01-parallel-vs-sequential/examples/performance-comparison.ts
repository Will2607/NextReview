// Standalone script (tsx). No Next.js, no React.
// wait() is simulated I/O via setTimeout — not production RTT.
// The three operations already share account identity; none needs
// another function's result. Sequential vs overlapping waits only.
// Sequential and parallel runs must not overlap, or timings mix.

type DashboardSnapshot = {
  profile: string;
  notifications: number;
  preferences: string;
};

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function getProfile(): Promise<string> {
  await wait(400);
  return "Ada";
}

async function getNotifications(): Promise<number> {
  await wait(300);
  return 3;
}

async function getPreferences(): Promise<string> {
  await wait(300);
  return "weekly";
}

function snapshotsMatch(
  left: DashboardSnapshot,
  right: DashboardSnapshot
): boolean {
  return (
    left.profile === right.profile &&
    left.notifications === right.notifications &&
    left.preferences === right.preferences
  );
}

async function runSequential(): Promise<DashboardSnapshot> {
  // Each await blocks the next start: ~400 + 300 + 300 ms illustrated.
  const profile = await getProfile();
  const notifications = await getNotifications();
  const preferences = await getPreferences();
  return { profile, notifications, preferences };
}

async function runParallel(): Promise<DashboardSnapshot> {
  // All three start before any await: illustrated ~max(400, 300, 300) ms.
  const [profile, notifications, preferences] = await Promise.all([
    getProfile(),
    getNotifications(),
    getPreferences(),
  ]);
  return { profile, notifications, preferences };
}

async function main(): Promise<void> {
  const sequentialStarted = performance.now();
  const sequentialResult = await runSequential();
  const sequentialMs = performance.now() - sequentialStarted;

  const parallelStarted = performance.now();
  const parallelResult = await runParallel();
  const parallelMs = performance.now() - parallelStarted;

  const savedMs = sequentialMs - parallelMs;
  const reductionPercent = (savedMs / sequentialMs) * 100;

  console.log(`Sequential execution time: ${sequentialMs.toFixed(0)} ms`);
  console.log(`Parallel execution time: ${parallelMs.toFixed(0)} ms`);
  console.log(`Time saved: ${savedMs.toFixed(0)} ms`);
  console.log(
    `Elapsed time reduction: ${reductionPercent.toFixed(1)}%`
  );
  console.log(
    `Equivalent data structures: ${snapshotsMatch(sequentialResult, parallelResult)}`
  );
  console.log(
    "Illustrative expectation ~1000 ms vs ~400 ms; not a network benchmark."
  );
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown failure";
  console.error(`performance-comparison failed: ${message}`);
  process.exitCode = 1;
});
