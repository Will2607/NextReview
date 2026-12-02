// Isolated Server Components. In-memory account data — not a live backend.
// Profile and preferences both already have the account identity (here: a
// fixed demo id). Neither JSON is an input to the other.
// Child-level fetch does not promise a particular start order or overlap.

type Profile = {
  id: number;
  displayName: string;
};

type Preferences = {
  accountId: number;
  digest: "daily" | "weekly";
};

const profileStore: Profile = { id: 1, displayName: "Ada" };
const preferenceStore: Preferences = { accountId: 1, digest: "weekly" };

export async function getAccountProfile(): Promise<Profile> {
  return profileStore;
}

export async function getAccountPreferences(): Promise<Preferences> {
  return preferenceStore;
}

async function AccountProfile() {
  // This panel only needs the display name, so it loads profile itself.
  const profile = await getAccountProfile();
  return <h1>{profile.displayName}</h1>;
}

async function AccountPreferences() {
  // Preferences use the same known account; they do not wait on profile.
  const preferences = await getAccountPreferences();
  return <p>Email digest: {preferences.digest}</p>;
}

// Parent composes the dashboard. It does not load either slice, so it
// does not create an artificial await chain between the two children.
export default async function AccountDashboard() {
  return (
    <main>
      <AccountProfile />
      <AccountPreferences />
    </main>
  );
}
