// Isolated Server Component. Simulated services — not a live backend.
// Recommendations always reject after a short delay (deterministic).
// Promise.all fail-fast ≠ cancellation of the other calls.

type Profile = { displayName: string };
type Order = { id: number; total: number };

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export async function getProfile(): Promise<Profile> {
  await wait(150);
  return { displayName: "Ada" };
}

export async function getOrders(): Promise<Order[]> {
  await wait(150);
  return [{ id: 501, total: 89 }];
}

export async function getRecommendations(): Promise<string[]> {
  await wait(80);
  throw new Error("Recommendations service unavailable");
}

export async function loadWithPromiseAll(): Promise<
  [Profile, Order[], string[]]
> {
  // Starts all three. Aggregate rejects when recommendations throw.
  // getProfile / getOrders may still finish after this Promise rejects.
  return Promise.all([
    getProfile(),
    getOrders(),
    getRecommendations(),
  ]);
}

export async function loadWithPromiseAllSettled(): Promise<
  [
    PromiseSettledResult<Profile>,
    PromiseSettledResult<Order[]>,
    PromiseSettledResult<string[]>,
  ]
> {
  // Waits for every settlement. Failures stay on rejected slots.
  return Promise.allSettled([
    getProfile(),
    getOrders(),
    getRecommendations(),
  ]);
}

export default async function ParallelErrorHandlingPage() {
  let promiseAllRejected = false;

  try {
    await loadWithPromiseAll();
  } catch {
    // Expected: recommendations reject the aggregate.
    promiseAllRejected = true;
  }

  const [profileResult, ordersResult, recommendationsResult] =
    await loadWithPromiseAllSettled();

  // Essential: missing profile is a page failure, not an empty user.
  if (profileResult.status !== "fulfilled") {
    throw profileResult.reason;
  }

  if (ordersResult.status !== "fulfilled") {
    throw ordersResult.reason;
  }

  const recommendations =
    recommendationsResult.status === "fulfilled"
      ? recommendationsResult.value
      : null;

  return (
    <section>
      <h1>{profileResult.value.displayName}</h1>
      <p>{ordersResult.value.length} order(s)</p>
      {recommendations ? (
        <p>{recommendations.length} recommendation(s)</p>
      ) : (
        <p>Recommendations unavailable</p>
      )}
      <p>
        Promise.all rejected: {promiseAllRejected ? "yes" : "no"}
      </p>
    </section>
  );
}
