// Server Component: HTML form + inline Server Function.
// Can submit before client JS loads (progressive enhancement).
// Field-level UI lives in action-error-handling.tsx.

import { previewPreferences } from "./basic-server-action";

export default function PreferencesForm() {
  async function submitPreferences(formData: FormData): Promise<void> {
    "use server";

    // React supplies FormData from named inputs when the form POSTs.
    const result = await previewPreferences(formData);

    if (result.status === "error") {
      // Do not swallow failed validation. Generic message only — no FormData dump.
      throw new Error(result.message);
    }

    console.log("Travel preferences preview succeeded.");
  }

  return (
    <form action={submitPreferences}>
      <label htmlFor="displayName">Display name</label>
      <input id="displayName" name="displayName" type="text" required />

      <label htmlFor="cabinClass">Cabin class</label>
      <select id="cabinClass" name="cabinClass" required>
        <option value="economy">Economy</option>
        <option value="business">Business</option>
      </select>

      <label htmlFor="language">Preferred language</label>
      <select id="language" name="language" required>
        <option value="en">English</option>
        <option value="es">Spanish</option>
      </select>

      <button type="submit">Preview preferences</button>
    </form>
  );
}
