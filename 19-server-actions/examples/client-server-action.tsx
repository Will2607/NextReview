"use client";

// Event-handler invocation. Requires JavaScript (not a native form POST).
// previewPreferences still runs on the server; the client only holds a reference.

import { useState, useTransition } from "react";

import { previewPreferences, type ActionState } from "./basic-server-action";

export default function ClientPreferencesPreview() {
  const [displayName, setDisplayName] = useState("Ada");
  const [cabinClass, setCabinClass] = useState("economy");
  const [language, setLanguage] = useState("en");
  const [result, setResult] = useState<ActionState>({ status: "idle" });
  const [isPending, startTransition] = useTransition();

  function handlePreview() {
    const formData = new FormData();
    formData.set("displayName", displayName);
    formData.set("cabinClass", cabinClass);
    formData.set("language", language);

    // Transitions mark the Server Function as pending UI work.
    startTransition(async () => {
      try {
        const next = await previewPreferences(formData);
        setResult(next);
      } catch {
        setResult({
          status: "error",
          message: "Unable to preview preferences.",
        });
      }
    });
  }

  return (
    <section>
      <label htmlFor="client-displayName">Display name</label>
      <input
        id="client-displayName"
        value={displayName}
        onChange={(event) => setDisplayName(event.target.value)}
      />

      <label htmlFor="client-cabinClass">Cabin class</label>
      <select
        id="client-cabinClass"
        value={cabinClass}
        onChange={(event) => setCabinClass(event.target.value)}
      >
        <option value="economy">Economy</option>
        <option value="business">Business</option>
      </select>

      <label htmlFor="client-language">Preferred language</label>
      <select
        id="client-language"
        value={language}
        onChange={(event) => setLanguage(event.target.value)}
      >
        <option value="en">English</option>
        <option value="es">Spanish</option>
      </select>

      <button type="button" onClick={handlePreview} disabled={isPending}>
        {isPending ? "Previewing..." : "Preview"}
      </button>

      {result.status === "idle" ? <p>No preview yet.</p> : null}
      {result.status === "success" ? <p>{result.message}</p> : null}
      {result.status === "error" ? <p>{result.message}</p> : null}
    </section>
  );
}
