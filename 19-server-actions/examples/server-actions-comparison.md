# Server Actions: Practical Comparison

Examples **preview** fictional travel preferences. They do not persist, authenticate, or prove cache invalidation.

## 1. Server Functions vs Server Actions

A Server Function is any `"use server"` async function React can POST to. A Server Action is that function used as a form/`formAction`/`startTransition` mutation.

## 2. Module-level vs inline

| Declaration | Where it lives | Who can import it |
| --- | --- | --- |
| File starts with `"use server"` | Dedicated module | Client and Server Components |
| `"use server"` inside an async function | Server Component body | Passed as `action` prop, not imported from client files |

Runtime exports of a module-level file must be **async functions**.

## 3. Form vs event handler

```text
Form POST (can work before JS)

<input name="..."> → FormData → Server Function

Click handler (needs JS)

onClick → FormData in memory → startTransition → Server Function
```

Explanation: native `action={fn}` uses HTML submit. `type="button"` plus `useTransition` needs the bundle.

## 4. `useActionState` vs `useFormStatus`

| Hook | What it reports | Where to call it |
| --- | --- | --- |
| `useActionState` | Last serializable result, dispatcher, that action’s pending flag | Client Component that owns the form |
| `useFormStatus` | Parent **form** pending (and related status) | Child rendered **inside** that form |

## 5. Expected vs unexpected errors

Validation/business deny → `ActionState` `error`. Infra/bugs → throw, `error.tsx`. Do not map both to success.

## 6. Server Actions vs Route Handlers

Preference form → Action. Payment webhook / mobile API → Route Handler. Both still validate and authorize.

## 7. Revalidation APIs

| API | After a successful mutation | Typical intent |
| --- | --- | --- |
| `revalidatePath("/settings")` | Marks that route’s cache | Next visit/render of that path |
| `revalidateTag("products", "max")` | Stale-while-revalidate | Shared tagged data |
| `updateTag("products")` | Immediate expire (Server Actions) | Read-your-own-writes |

Invalidation without a real write does not demonstrate cache behavior.

## 8. Security checklist

Trusted session identity? Resource authz? Untrusted FormData narrowed? Minimal return? No hidden `userId` as proof? No secrets in `ActionState`?

## 9. Testing guide

1. `npx tsx 19-server-actions/examples/action-validation.ts` — valid trimmed `"Ada"`; short name rejected.
2. Copy forms into an **existing** App Router app. Submit empty/invalid fields → field errors in `action-error-handling.tsx`; valid → preview message. Watch the **server** log for “preview succeeded” from `form-server-action.tsx` (no FormData dump).
3. Disable JS: Server Component form may still POST; the client button in `client-server-action.tsx` will not.
4. Pending: submit and watch the disabled label. That is **not** duplicate-payment protection.
5. `tsx` cannot exercise React’s Server Function transport. `action-revalidation.ts` comments require a **real** mutation and cached route to verify `revalidatePath` / tags.

Do not claim persistence, authorization, or cache behavior has been tested unless that infrastructure actually exists.

These files are teaching fixtures, not a production mutation stack.
