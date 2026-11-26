# Client-Side Data Fetching

Client-side fetching runs **in the browser** after hydration (or after a user event). It exists for interactivity, not as a default replacement for Server Component `await fetch`. This lesson assumes the parent Fetching Locations lesson.

## 1. Overview

A Client Component issues HTTP from the browser (`fetch`), then stores the result in React state. The request is not part of the server render of that tree: HTML may still be prerendered, but **effects and clicks run only on the client**.

Use it when the work is **user-driven**, **browser-dependent**, or **post-load** (refresh, search, load more). Do not use it to hide private credentials or to query a database. Prefer a Route Handler as the public HTTP surface; keep secrets on the server.

Server fetching can complete before HTML is sent. Client fetching starts later, so the first paint often lacks that data unless a Server Component already passed it as props.

## 2. How It Works

```text
Initial render (may be server HTML)
→ Hydration
→ Effect or user event
→ HTTP request
→ Response
→ setState
→ Re-render
```

`"use client"` marks a **client boundary**. `useState` holds idle/loading/success/error. `useEffect` synchronizes with an **external** resource (URL, ID). `fetch` + `async`/`await` live **inside** the effect or an event handler—not on the component function.

**Client Components cannot be `async` functions.** `export default async function Page()` is a Server Component pattern. On the client, start async work from effects or handlers:

```ts
// Incorrect (do not use):
// useEffect(async () => { await fetch(...) }, []);
```

An async effect callback returns a Promise, which React does not treat as cleanup. Nest `async function load() { ... }; void load();` and return a **synchronous** cleanup.

## 3. Request Lifecycle

| State | Meaning |
| --- | --- |
| Idle | No request yet (typical for buttons) |
| Loading | In flight |
| Success | Usable payload |
| Error | Failed; UI should explain, not crash |

`fetch` **resolves** on HTTP 404/500. Only transport failures reject. Always check `response.ok` (or `status`) before `json()`.

| Failure | Typical signal |
| --- | --- |
| Network | `fetch` rejects |
| HTTP | `!response.ok` |
| Invalid body | `json()` throws or shape is wrong |
| Abort | `AbortError`; usually not a user-facing error |

`as Post[]` does **not** validate JSON at runtime.

## 4. Effect-Based vs Event-Driven Fetching

| | Effect | Event |
| --- | --- | --- |
| Trigger | Mount / dependency change | Click, submit, explicit action |
| Intent | Keep UI in sync with a resource | Perform a user-requested operation |
| Initial state | Often loading immediately | Often idle |
| Example | `posts` for `postId` in the URL/UI | Refresh, Search, Load more |

If the user **caused** the request, put `fetch` in the **handler**. An effect that only wraps a button is the wrong primitive and is harder to cancel and test.

## 5. Request Cancellation and Race Conditions

```text
Request A starts (id=1)
Request B starts (id=2)
B finishes → UI shows post 2
A finishes later → UI incorrectly shows post 1
```

Fix: create an `AbortController` per effect run, pass `signal` to `fetch`, **abort in cleanup**, and skip `setState` on abort. Alternatively, ignore stale completions with a `let cancelled = false` flag. Aborting is better: it stops work and avoids treating cancel as a hard error if you ignore `AbortError`.

React **Strict Mode** remounts effects in development (setup → cleanup → setup). Cleanup must be correct; do not disable Strict Mode to hide leaks.

## 6. Architectural Considerations

**Fits:** interactive dashboards, refresh, search, widgets, `localStorage`/`navigator`-based URLs.

**Poor fit:** SEO-critical first content, DB access, private keys, data a Server Component already has (avoids a duplicate client round-trip).

```text
Client Component → Route Handler → private resource
```

Do not import DB drivers into Client Components. Libraries such as SWR or TanStack Query manage cache, deduping, and abort; they are **not** used in this lesson.

## 7. Advantages and Trade-offs

| | Implication |
| --- | --- |
| Interactivity | Natural for clicks and later refetches |
| First paint | Data often missing until the client request finishes |
| JS | Fetch + state + error UI ship to the browser |
| Latency | Extra RTT after hydration |
| UX states | You own loading/error/empty |
| Security | Only public or session-gated HTTP; no secrets in the bundle |
| Lifecycle | Races, abort, and Strict Mode cleanup are your problem |

None of this implies “faster” or “slower” in general.

## 8. Best Practices and Common Mistakes

- Check `response.ok`; handle loading, error, success, and empty.
- Abort or ignore stale responses; keep effect deps accurate.
- Event → handler. Resource sync → effect.
- Never put private credentials in client code.
- Do not mark a whole page `"use client"` for one widget.
- Do not make the `useEffect` callback itself `async`.
- Type assertions are not runtime validation.

```ts
// Incorrect: async effect callback (Promise is not cleanup)
// useEffect(async () => { await fetch(url); }, [url]);

// Incorrect: treating 404 as success
// const data = await (await fetch(url)).json();
```

## 9. Key Takeaways

1. Client fetch runs after hydration or a user event, not as an async Client Component.
2. `fetch` does not throw on HTTP errors; use `response.ok`.
3. Effects sync to a resource; handlers run user-triggered requests.
4. Abort (or ignore) in-flight work when deps change or the component unmounts.
5. Strict Mode double-invokes effects in development; cleanup must be real.
6. Secrets and databases stay behind a server HTTP boundary.
7. `as Type` does not validate API JSON.

## 10. References

- [Fetching data](https://nextjs.org/docs/app/getting-started/fetching-data)
- [Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [`useEffect`](https://react.dev/reference/react/useEffect)
- [Synchronizing with Effects](https://react.dev/learn/synchronizing-with-effects)
- [AbortController](https://developer.mozilla.org/en-US/docs/Web/API/AbortController)
