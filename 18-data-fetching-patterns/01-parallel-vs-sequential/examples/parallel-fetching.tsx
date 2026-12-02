// Isolated Server Component. In-memory dashboard — not a live backend.
// wait() is educational I/O latency, not a measured RTT.
// Profile, notifications, and preferences all take the same known accountId.

type Profile = {
  accountId: number;
  displayName: string;
};

type Notification = {
  id: number;
  message: string;
};

type Preferences = {
  accountId: number;
  digest: "daily" | "weekly";
};

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export async function getProfile(accountId: number): Promise<Profile> {
  await wait(400);
  return { accountId, displayName: "Ada" };
}

export async function getNotifications(
  accountId: number
): Promise<Notification[]> {
  await wait(300);
  return [{ id: 1, message: `Welcome, account ${accountId}` }];
}

export async function getPreferences(
  accountId: number
): Promise<Preferences> {
  await wait(300);
  return { accountId, digest: "weekly" };
}

export async function getDashboardData(accountId: number): Promise<{
  profile: Profile;
  notifications: Notification[];
  preferences: Preferences;
}> {
  // All three calls start here. None needs another function's JSON.
  // Promise.all waits until every promise fulfills; order matches the array.
  // Illustrative overlap ~max(400, 300, 300) = 400 ms, not 1,000 ms sequential.
  // Real elapsed time can be higher (timer slack, GC, event-loop delay).
  const [profile, notifications, preferences] = await Promise.all([
    getProfile(accountId),
    getNotifications(accountId),
    getPreferences(accountId),
  ]);

  return { profile, notifications, preferences };
}

export default async function ParallelFetchingPage() {
  const { profile, notifications, preferences } =
    await getDashboardData(1);

  return (
    <section>
      <h1>{profile.displayName}</h1>
      <p>{notifications.length} notification(s)</p>
      <p>Digest: {preferences.digest}</p>
    </section>
  );
}
