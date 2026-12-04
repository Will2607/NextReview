"use client";

// Structured expected errors via useActionState.
// useFormStatus must run in a child of <form>, not on the form owner.

import { useActionState } from "react";
import { useFormStatus } from "react-dom";

import { previewPreferencesWithState } from "./basic-server-action";
import type { ActionState } from "./action-validation";

const initialState: ActionState = { status: "idle" };

function SubmitButton() {
  // pending reflects the parent form's in-flight POST, not this component's local state.
  const { pending } = useFormStatus();

  return (
    <button type="submit" disabled={pending}>
      {pending ? "Previewing..." : "Preview preferences"}
    </button>
  );
}

export default function PreferencesActionForm() {
  const [state, formAction, isPending] = useActionState(
    previewPreferencesWithState,
    initialState
  );

  const fieldErrors = state.status === "error" ? state.fieldErrors : undefined;
  const displayInvalid = Boolean(fieldErrors?.displayName);
  const cabinInvalid = Boolean(fieldErrors?.cabinClass);
  const languageInvalid = Boolean(fieldErrors?.language);

  return (
    <form action={formAction} aria-busy={isPending}>
      <label htmlFor="action-displayName">Display name</label>
      <input
        id="action-displayName"
        name="displayName"
        aria-invalid={displayInvalid}
        aria-describedby={displayInvalid ? "err-displayName" : undefined}
      />
      {fieldErrors?.displayName ? (
        <p id="err-displayName">{fieldErrors.displayName}</p>
      ) : null}

      <label htmlFor="action-cabinClass">Cabin class</label>
      <select
        id="action-cabinClass"
        name="cabinClass"
        aria-invalid={cabinInvalid}
        aria-describedby={cabinInvalid ? "err-cabinClass" : undefined}
      >
        <option value="economy">Economy</option>
        <option value="business">Business</option>
      </select>
      {fieldErrors?.cabinClass ? (
        <p id="err-cabinClass">{fieldErrors.cabinClass}</p>
      ) : null}

      <label htmlFor="action-language">Preferred language</label>
      <select
        id="action-language"
        name="language"
        aria-invalid={languageInvalid}
        aria-describedby={languageInvalid ? "err-language" : undefined}
      >
        <option value="en">English</option>
        <option value="es">Spanish</option>
      </select>
      {fieldErrors?.language ? (
        <p id="err-language">{fieldErrors.language}</p>
      ) : null}

      <SubmitButton />

      <p role="status" aria-live="polite">
        {state.status === "success" ? state.message : null}
        {state.status === "error" ? state.message : null}
        {state.status === "idle" ? "Ready to preview." : null}
      </p>
    </form>
  );
}
