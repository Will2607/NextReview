"use server";

// Educational Server Function. Preview only — no persistent store.
// Calling revalidatePath here would not prove cache behavior without a real cache.

import { previewPreferences, type ActionState } from "./basic-server-action";

export async function previewPreferencesWithoutCacheMutation(
  formData: FormData
): Promise<ActionState> {
  const result = await previewPreferences(formData);
  return result;
}

// --- Documentation only. Do not export as a public invalidation API. ---
//
// A. Path invalidation after a real, authorized mutation:
//   1. const viewer = await getSession(); // trusted server identity
//   2. validate + authorize the operation
//   3. await updateSettings(input)
//   4. revalidatePath("/settings")
//   5. return { status: "success", message: "Saved." }
//
// B. Tag SWR after a catalog write:
//   await updateProduct(input)
//   revalidateTag("products", "max")
//
// C. Read-your-own-writes (Server Action only):
//   await updateProduct(input)
//   updateTag("products")
//
// Why mutation then invalidation: empty cache refresh without a write is a no-op.
// Path vs tag: one route vs every consumer of that tag.
// updateTag expires immediately so the next read waits for fresh data.
//
// After success + revalidation:
//   redirect("/settings")
// Place redirect outside catch-all; it throws control flow.
//
// import { revalidatePath, revalidateTag, updateTag } from "next/cache";
// import { redirect } from "next/navigation";
