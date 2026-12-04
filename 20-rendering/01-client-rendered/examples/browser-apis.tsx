"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "next-review:cabin-preference";

type CabinPreference = "economy" | "business";

const DEFAULT_PREFERENCE: CabinPreference = "economy";

function isCabinPreference(value: string | null): value is CabinPreference {
  return value === "economy" || value === "business";
}

function readStoredPreference(): {
  preference: CabinPreference | null;
  available: boolean;
} {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return {
      preference: isCabinPreference(stored) ? stored : null,
      available: true,
    };
  } catch {
    return { preference: null, available: false };
  }
}

function writeStoredPreference(value: CabinPreference): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, value);
    return true;
  } catch {
    return false;
  }
}

export function TravelPreferences() {
  // Always start from the same value so server HTML and hydration match.
  const [cabinClass, setCabinClass] = useState<CabinPreference>(
    DEFAULT_PREFERENCE
  );
  const [storageNote, setStorageNote] = useState<string | null>(null);

  useEffect(() => {
    // useEffect runs after client commit, never during server HTML generation.
    // A one-time load can call setState; that extra client render is expected.
    const result = readStoredPreference();
    if (!result.available) {
      setStorageNote("Browser storage is unavailable. Changes stay on this page.");
      return;
    }
    if (result.preference !== null) {
      setCabinClass(result.preference);
    }
  }, []);

  function handleCabinChange(next: CabinPreference) {
    setCabinClass(next);
    // Persist in the gesture that chose the value. A second effect on
    // cabinClass could write "economy" before the load effect reads "business".
    const saved = writeStoredPreference(next);
    setStorageNote(
      saved
        ? null
        : "Browser storage is unavailable. Changes stay on this page."
    );
  }

  return (
    <section>
      <h2>Cabin preference</h2>
      <p>Saved only as economy or business. Do not store credentials here.</p>
      <label>
        <input
          type="radio"
          name="cabin-preference"
          value="economy"
          checked={cabinClass === "economy"}
          onChange={() => handleCabinChange("economy")}
        />
        Economy
      </label>
      <label>
        <input
          type="radio"
          name="cabin-preference"
          value="business"
          checked={cabinClass === "business"}
          onChange={() => handleCabinChange("business")}
        />
        Business
      </label>
      {storageNote ? <p>{storageNote}</p> : null}
    </section>
  );
}
