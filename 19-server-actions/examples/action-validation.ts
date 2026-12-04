// Pure validation. No React, no Next.js.
// FormData values are untrusted runtime data — TypeScript types do not check them.

export type PreferencesInput = {
  displayName: string;
  cabinClass: "economy" | "business";
  language: "en" | "es";
};

export type PreferencesFieldErrors = {
  displayName?: string;
  cabinClass?: string;
  language?: string;
};

export type ValidationResult =
  | { success: true; data: PreferencesInput }
  | { success: false; fieldErrors: PreferencesFieldErrors };

export type ActionState =
  | { status: "idle" }
  | { status: "success"; message: string }
  | {
      status: "error";
      message: string;
      fieldErrors?: PreferencesFieldErrors;
    };

function isCabinClass(
  value: string
): value is PreferencesInput["cabinClass"] {
  return value === "economy" || value === "business";
}

function isLanguage(value: string): value is PreferencesInput["language"] {
  return value === "en" || value === "es";
}

function readTextField(
  formData: FormData,
  key: string
): string | null {
  const raw = formData.get(key);
  if (raw === null) {
    return null;
  }
  // Files are not valid for these text preferences.
  if (typeof raw !== "string") {
    return null;
  }
  return raw;
}

export function validatePreferences(formData: FormData): ValidationResult {
  const fieldErrors: PreferencesFieldErrors = {};

  const displayRaw = readTextField(formData, "displayName");
  const cabinRaw = readTextField(formData, "cabinClass");
  const languageRaw = readTextField(formData, "language");

  const displayName = displayRaw?.trim() ?? "";
  if (displayRaw === null) {
    fieldErrors.displayName = "Display name is required.";
  } else if (displayName.length < 2 || displayName.length > 80) {
    fieldErrors.displayName = "Use 2 to 80 characters.";
  }

  if (cabinRaw === null || !isCabinClass(cabinRaw)) {
    fieldErrors.cabinClass = "Choose economy or business.";
  }

  if (languageRaw === null || !isLanguage(languageRaw)) {
    fieldErrors.language = "Choose English or Spanish.";
  }

  if (
    fieldErrors.displayName ||
    fieldErrors.cabinClass ||
    fieldErrors.language
  ) {
    return { success: false, fieldErrors };
  }

  if (
    cabinRaw !== null &&
    languageRaw !== null &&
    isCabinClass(cabinRaw) &&
    isLanguage(languageRaw)
  ) {
    return {
      success: true,
      data: {
        displayName,
        cabinClass: cabinRaw,
        language: languageRaw,
      },
    };
  }

  return { success: false, fieldErrors };
}

// Valid: displayName "Ada", cabinClass "economy", language "en"
// Invalid: missing fields, name "A", cabinClass "first", File instead of string

function runEducationalChecks(): void {
  const valid = new FormData();
  valid.set("displayName", "  Ada  ");
  valid.set("cabinClass", "economy");
  valid.set("language", "en");
  const ok = validatePreferences(valid);
  console.log(
    `Valid trimmed name: ${ok.success && ok.data.displayName === "Ada"}`
  );

  const invalid = new FormData();
  invalid.set("displayName", "A");
  invalid.set("cabinClass", "first");
  const bad = validatePreferences(invalid);
  console.log(
    `Invalid rejected: ${!bad.success && Boolean(bad.fieldErrors.displayName)}`
  );
}

const invokedPath = process.argv[1]?.replaceAll("\\", "/");
if (invokedPath?.endsWith("action-validation.ts")) {
  runEducationalChecks();
}
