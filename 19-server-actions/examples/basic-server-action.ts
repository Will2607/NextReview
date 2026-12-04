"use server";

// Module-level Server Functions. Next.js POSTs here; this is not a local call.
// Only async runtime exports. ActionState is a type-only re-export.
// Preview only: nothing is written to a database or session.

import {
  validatePreferences,
  type ActionState,
} from "./action-validation";

export type { ActionState };

export async function previewPreferences(
  formData: FormData
): Promise<ActionState> {
  // FormData arrives from the browser. Validate before any business logic.
  const parsed = validatePreferences(formData);

  if (!parsed.success) {
    return {
      status: "error",
      message: "Check the highlighted fields.",
      fieldErrors: parsed.fieldErrors,
    };
  }

  // Harmless preview of normalized values. No persistence, no account access.
  return {
    status: "success",
    message: `Preview ${parsed.data.displayName} · ${parsed.data.cabinClass} · ${parsed.data.language}`,
  };
}

export async function previewPreferencesWithState(
  previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  // useActionState always passes the last result first; this preview ignores it.
  void previousState;
  return previewPreferences(formData);
}
