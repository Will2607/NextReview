# Server Actions

A **Server Function** is an `async` function marked `"use server"` that React can invoke over the network. A **Server Action** is that function used as an **action**: form submit, `formAction`, or a `startTransition` mutation. They are the same mechanism in different clothes. **Fetching** reads (`getPreferences`). **Mutation** writes (create/update/delete/change server state). Airline: load cabin preferences vs **save** a new cabin class. Cache Components stay disabled. Examples **preview** validated input; they do **not** persist accounts.

## 1. Overview

**What:** UI-triggered server work with a managed POST. **How:** `"use server"` + form `action` or client call. **Why:** skip a custom Route Handler per form, keep authz on the server. **When:** mutations from React UI. **Limit:** still a network/security boundary—not a local function.

## 2. How Server Actions Work

```text
Server Action execution flow

Browser form or event
     |
     v
POST (framework transport)
     |
     v
Server Function
     |
     v
Validate input and permissions
     |
     v
Execute permitted mutation
     |
     v
Revalidate cached data if needed
     |
     v
Return result / updated UI
```

Explanation: Next.js uses **POST**. React wires the UI. You do not need a Route Handler for every form, but you **must** treat arguments as untrusted remote input.

## 3. The `"use server"` Directive

**Module-level** (importable from Client Components): first line of the file; **only async runtime exports** (plus `export type`). No sync helpers, config objects, or runtime constants.

**Function-level** (inside a Server Component): `"use server"` as the first statement of that `async` function; pass it as `action={fn}`.

`"use server"` does **not** authorize, validate, or hide the endpoint. Server Components do **not** need it just to run on the server. Keep `validatePreferences` in a **non**-`"use server"` module.

## 4. `"use server"` vs `server-only`

| Mechanism | Responsibility | Typical use |
| --- | --- | --- |
| `"use server"` | Exposes **callable** Server Functions through React’s POST/action protocol. | Form mutations, client-invoked updates. |
| `import "server-only"` | **Blocks** the module from the client bundle. | DAL, secrets, DB clients that must never be imported by `"use client"`. |

A private helper should stay `server-only`. Making it a Server Function **publishes** a mutation endpoint.

## 5. Server Actions with HTML Forms

```tsx
<form action={createPost}>
  <input name="title" />
  <button type="submit">Create post</button>
</form>
```

`action` is the Server Function. On submit, React passes **FormData**. `name="title"` becomes `formData.get("title")`. The function runs **on the server after submit**. Validate **there**. Direct form actions may return `Promise<void>`. Use **`useActionState`** when the UI needs structured state.

## 6. Understanding FormData

`get(name)` is `string | File | null`. `getAll` is for repeated names. Always narrow: `typeof title !== "string"` (reject `File` and `null`). `Object.fromEntries(formData)` is unvalidated and may include `$ACTION_*` keys. Prefer **named** `get` calls.

## 7. Server-Side Input Validation

Client `required` helps UX; attackers skip the browser. Validate cabin class, language, display-name length on the **server**. Treat `unknown`/`FormData` as untrusted. Missing ≠ invalid ≠ valid. Zod/Valibot are optional; this lesson uses small TypeScript guards.

## 8. Calling Actions from Client Components

Import from a **module-level** `"use server"` file. The client gets a **server reference**, not the privileged body. Use `useTransition` + `startTransition` for buttons that are not form submit. Forms for real submissions; event handlers for clicks/toggles. Arguments and returns must be **serializable**. Event-handler actions **need JavaScript**.

## 9. `useActionState`

```ts
const [state, formAction, isPending] = useActionState(
  updatePreferences,
  initialState
);
```

`state` is the last result (starts as `initialState`). `formAction` goes on `<form action>`. `isPending` is true while that action runs. Signature becomes `(previousState, formData)`. `previousState` is the prior result. Returned state must be serializable and **must not** include secrets. Use this instead of deprecated `useFormState`.

```text
useActionState lifecycle

idle initialState → submit → pending → Server Function → new state → UI update
```

Explanation: React keeps the form usable while the POST runs, then replaces `state` with the serializable return value.

## 10. `useFormStatus`

`useFormStatus()` (from `react-dom`) must run in a **child** of the form, in a Client Component. On the component that **renders** `<form>`, it does not see that form. `pending` disables the button and shows “Saving…”. UI disable ≠ **server** idempotency.

`useActionState.isPending` is **that action**. `useFormStatus().pending` is **the parent form**. Related, not identical.

## 11. Progressive Enhancement

A Server Component `<form action={serverFn}>` can submit **before** JS loads (native POST). Client forms can **queue** until hydration. `useActionState` still works with compatible Server Function forms. **`onClick` + Server Function` does not work without JS.**

## 12. Expected and Unexpected Errors

**Expected:** missing/invalid fields, business rules, anticipated deny → return **ActionState** (`idle` | `success` | `error` + optional `fieldErrors`). **Unexpected:** DB down, bugs → throw toward `error.tsx`. Do not `catch` everything into `{ status: "success" }`. No stack traces or tokens in client state.

## 13. Authentication and Authorization

Treat every Server Action as a **public POST**. Hidden buttons, disabled inputs, hidden `userId`, “the page already checked”, and “secret” action ids are **not** authz. Customer A must not mutate B’s booking `AE1002`. Check identity and permission **in the action or DAL**. These examples only **preview** fictional preferences—no account writes.

## 14. Cache Revalidation After Mutations

Writing a DB row does not refresh HTML/Data Cache by itself.

```ts
await updateRecord(validatedInput);
revalidatePath("/settings");
```

Mutate **first**, then invalidate. `revalidatePath("/settings")` — that route. `revalidateTag("products", "max")` — SWR stale. `updateTag("products")` — expire now (**Server Actions only**; read-your-own-writes). Invalidation is not the mutation. No one-arg `revalidateTag`.

## 15. Redirecting After Success

```ts
await createRecord(validatedInput);
revalidatePath("/records");
redirect("/records");
```

`redirect()` **throws** a control-flow exception. Do not wrap it in a catch-all. Code after `redirect()` does not run.

## 16. Duplicate Submissions and Idempotency

Double-clicks, retries, extra tabs. Pending UI helps; it is **not** idempotency. Re-saving the same preferences can be the same end state; creating a **payment twice** is not. Conceptually: idempotency keys, unique constraints, transactions. Not implemented here.

## 17. Server Actions vs Route Handlers

| Dimension | Server Action | Route Handler |
| --- | --- | --- |
| Invocation | React `action` / transition POST | Explicit `app/api/...` HTTP methods |
| Consumer | This React UI | Browsers, mobile apps, webhooks |
| HTTP | Framework-managed POST | You own status, headers, body |
| UI | `useActionState`, RSC refresh | You wire the client |
| Typical | Settings form | Payment webhook, public REST |

Form preference update → Action. Stripe webhook → Route Handler. Mobile API → HTTP API. Both need validation and authz. Actions do **not** replace APIs.

## 18. Architectural Decision Framework

UI mutation? External HTTP? Form semantics? Trusted identity? Permissions? Input rules? Expected vs thrown errors? Which tags/paths to revalidate? Idempotency? Safe return payload?

## 19. Best Practices and Common Mistakes

Validate and authorize on the server. Isolate privileged I/O. Minimal serializable results. Structured expected errors. Pending UI. Revalidate what you changed. Know `redirect`. Patch Next/React.

```ts
// Incorrect: hidden field is not ownership
// const userId = String(formData.get("userId"));

// Incorrect: sync export from a "use server" module
// export const CABIN = "economy";

// Incorrect: catch swallows redirect()
// try { redirect("/x"); } catch { return { status: "error" }; }
```

## 20. Key Takeaways

1. A Server Function is `"use server"` + async; a Server Action is that function used as a React action.
2. Next.js invokes actions with POST; treat every argument as untrusted.
3. Module-level `"use server"` files may export only async runtime functions (and types).
4. `FormData.get` needs runtime narrowing; types do not validate the wire.
5. Authn/authz belong in the action or DAL, not in hidden UI.
6. `useActionState` supplies serializable `state`, `formAction`, and `isPending`.
7. `useFormStatus` reads the **parent form** from a child Client Component.
8. Expected failures return discriminated state; unexpected failures throw.
9. After a real mutation, `revalidatePath` / `revalidateTag(..., "max")` / `updateTag` refresh cache—not the write itself.
10. Route Handlers remain the HTTP surface for webhooks and non-UI clients.

## 21. References

- [Mutating data](https://nextjs.org/docs/app/getting-started/mutating-data) (current; replaces older `/updating-data`)
- [Forms](https://nextjs.org/docs/app/guides/forms)
- [Server Actions and Mutations](https://nextjs.org/docs/app/guides/server-actions)
- [Data security](https://nextjs.org/docs/app/guides/data-security)
- [Error handling](https://nextjs.org/docs/app/getting-started/error-handling)
- [`use server`](https://nextjs.org/docs/app/api-reference/directives/use-server)
- [`revalidatePath`](https://nextjs.org/docs/app/api-reference/functions/revalidatePath)
- [`updateTag`](https://nextjs.org/docs/app/api-reference/functions/updateTag)
- [`redirect`](https://nextjs.org/docs/app/api-reference/functions/redirect)
- [React `'use server'`](https://react.dev/reference/rsc/use-server)
- [`useActionState`](https://react.dev/reference/react/useActionState)
- [`useFormStatus`](https://react.dev/reference/react-dom/useFormStatus)
