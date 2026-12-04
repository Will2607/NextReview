# Client Rendering in Next.js

A **Client Component** belongs to the **client module graph**: the modules React treats as browser-capable after `"use client"`. **Client-side rendering** is generating or updating UI **in the browser**. They overlap, but they are not the same. A Client Component can still participate in **initial server HTML**, then hydrate and keep rendering in the browser. `"use client"` does **not** turn off server HTML for that component. Cache Components stay disabled. Examples are teaching fixtures, not a booking product.

## 1. Client Components and Client-Side Rendering

**What:** interactivity, state, effects, and browser APIs in the App Router. **How:** a `"use client"` **boundary** plus React state/events after **hydration**. **Why:** Server Components cannot attach `onClick` or read `localStorage`. **When:** passenger quantity, fare toggles, filters—UI that must react in the browser. **Limit:** the boundary also ships JavaScript; it is not a data-privacy shield.

Airline: a **passenger selector** is a Client Component. Its first paint can still be server HTML showing “1 passenger”. After hydration, Increase/Decrease update that number in the browser. That later update is client-side rendering. The component type did not skip the server.

## 2. The `"use client"` Directive

`"use client"` must be the **first statement** in the file, before imports. It cannot sit inside a function. It marks a **module boundary**: that file, and modules it **imports**, join the client graph. Nested files imported only from client code usually **do not** need their own directive. Put the directive on the **interactive leaf**, not the root layout—an unnecessary root boundary can pull large trees into the client bundle.

Client Components can use state, event handlers, effects, custom client hooks, browser APIs, and interactive UI. They **cannot** be `async` functions (`no-async-client-component`). Async work belongs in **event handlers** or appropriate client loading (see Client-Side Data Fetching). Do not fetch privileged data in the browser to hide it.

## 3. Initial Page Load

```text
Initial Client Component load (conceptual)

Server generates initial HTML
        |
        v
Browser displays available content
        |
        v
React loads required client JavaScript
        |
        v
React hydrates Client Components
        |
        v
Interactive behavior becomes available
```

Explanation: this is a **simplified model**. Resource loading, **streaming**, and hydration can **overlap**. Next.js also sends an **RSC Payload**: a compact serialized React tree (Server Component output, Client Component slots/file references, serializable props). It is **not** ordinary HTML and **not** a conventional JSON API. Do not inspect protocol internals here.

## 4. Hydration

**Hydration** is React attaching client behavior to **existing HTML**. It does not necessarily **replace** the DOM. A fare counter can already show `1` in the first HTML. After hydration, click handlers can change that value. Later **re-renders** (from `setState`) are a different phase: React computes a new snapshot and **commits** DOM diffs. Next.js owns `hydrateRoot`; do not call it in App Router code.

## 5. State, Events, and Re-Rendering

```text
Passenger quantity update

User clicks Increase
        |
        v
Event handler executes
        |
        v
State update is scheduled
        |
        v
React renders the updated component
        |
        v
Relevant DOM changes are committed
```

Explanation: React updates **what changed**, not necessarily the whole document. **State is a snapshot** for that render; `setQuantity(quantity + 1)` uses the click’s snapshot. When the next value depends on the previous, use a **functional update**: `setQuantity((previous) => previous + 1)`. Derive `total = quantity * 120` during render. Do not store that total in extra state.

## 6. Using Browser APIs

Client Components **may still run while generating initial HTML**. `window`, `document`, `localStorage`, and `navigator` exist in the browser, not during that server pass. Do **not** read them at **module init** or **during render**. Safe contexts: (1) **event handlers** after a user gesture; (2) **effects** after the component **commits on the client**. `useEffect` does **not** run during server rendering.

Load a cabin preference from `localStorage` **after** a deterministic initial render (`economy`), then **validate** `"economy" | "business"`. Storage can be missing or **throw** (privacy mode, quota). Keep the selector usable in memory. Never store credentials, tokens, or booking secrets.

## 7. Hydration Mismatches

A **hydration mismatch** happens when the first **client** render tree does not match the **server HTML**. Common causes: `localStorage` during render, unconditional `window`, `Date.now()` / `Math.random()` while rendering, locale-dependent formatting, invalid HTML nesting.

```tsx
// Incorrect (documentation only): avoids ReferenceError, still mismatches.
// const theme =
//   typeof window !== "undefined"
//     ? localStorage.getItem("theme")
//     : "light";
```

`typeof window !== "undefined"` does **not** make server HTML equal browser HTML. Safer: same initial value on both sides, then read storage/viewport in an **effect** or **external store subscription**. Expect an extra client render and a possible visual update. `suppressHydrationWarning` is a **narrow** hatch (for example a browser-formatted `<time>`), not a general fix.

## 8. Client-Side Rendering Without SSR

Some widgets cannot run on the server (DOM editors, libraries that touch `window` at import). In a **Client Component** module:

```tsx
import dynamic from "next/dynamic";

const BrowserWidget = dynamic(
  () => import("./browser-widget"),
  { ssr: false, loading: () => <p>Loading widget...</p> }
);
```

`dynamic()` loads the module on demand. `ssr: false` skips **prerender** for **that** component. `loading` is the placeholder while the chunk loads. **`ssr: false` is not supported in Server Components.** The rest of the page can still emit HTML. Trade-offs: later visibility, JS dependence, layout shift, weaker crawler HTML for that widget, extra download. Do **not** disable SSR for every toggle. Deeper lazy-loading patterns appear later on the roadmap.

## 9. Subsequent Navigation

On App Router client navigations, the browser can **fetch or reuse an RSC Payload** and update the tree **without** a full HTML document. Client Components then **render in the browser**. That is not a promise that **every** navigation skips the server; payloads still come from Next.js when needed. Routing details stay in the routing lessons.

## 10. Client JavaScript and Performance

The client **boundary** decides which of your modules are **candidates** for the browser bundle: state libraries, UI kits, and anything imported from `"use client"` files. Download, parse, execute, and **hydrate** all cost main-thread time. Keep boundaries **small** and at the interactive leaf. Bundling, **tree shaking**, and **code splitting** can omit unused exports—do not assume every import is copied verbatim. Measure in your app; this lesson has no benchmarks.

## 11. Professional Architectural Scenario

Flight-booking UI that belongs on the client: passenger counts, fare selection, expanding details, filters, **non-sensitive** cabin display prefs. Privileged booking records and secrets stay in **server** data access (see Handling Sensitive Data). Static copy and non-interactive schedule text do not need `"use client"`. Do not build a full PNR system here.

## 12. Common Mistakes and Best Practices

Use `"use client"` only where client capabilities are required. Keep the **first** render deterministic. Prefer functional updates when the next value depends on the last. Touch browser APIs in handlers or client effects. Handle storage failures. Avoid effects that only copy derived data into state. Do not store secrets in `localStorage`. Do not set `ssr: false` without a server-incompatible reason. Keep client dependencies focused. Measure real hydration and interaction costs.

```tsx
// Incorrect: layout-wide client boundary can enlarge the browser graph.
// "use client";
// export default function RootLayout({ children }) { return children; }

// Incorrect: disable SSR for a counter that can prerender "1" safely.
// const Counter = dynamic(() => import("./counter"), { ssr: false });

// Incorrect: hidden browser identity is not authorization.
// localStorage.setItem("userId", "42");
```

A root `"use client"` is a **graph** decision, not a convenience switch. `ssr: false` delays HTML that could have been correct. `localStorage` is not a trusted session.

## 13. Key Takeaways

- A Client Component is a module-graph role; client-side rendering is the browser producing or updating UI.
- `"use client"` marks a client boundary and does not disable initial server HTML.
- Hydration attaches behavior to existing markup; later `setState` work is a separate re-render and commit.
- Event handlers schedule state snapshots; values such as fare totals should be derived during render.
- `useEffect` does not run while the server generates HTML, so it is a valid place to read browser APIs after commit.
- Browser APIs belong in event handlers or post-commit effects, never in unguarded prerendered render.
- `typeof window !== "undefined"` can prevent a ReferenceError and still cause a hydration mismatch.
- `ssr: false` must be declared in a Client Component module and applies to the imported widget, not the whole page.
- Storage values are untrusted input: validate them, handle exceptions, and never store secrets.
- Keep client boundaries small so non-interactive markup and privileged data stay off the browser graph.

## References

- [Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [`use client` directive](https://nextjs.org/docs/app/api-reference/directives/use-client)
- [Lazy loading (`next/dynamic`)](https://nextjs.org/docs/app/guides/lazy-loading)
- [React hydration error](https://nextjs.org/docs/messages/react-hydration-error)
- [No async Client Component](https://nextjs.org/docs/messages/no-async-client-component)
- [`useState`](https://react.dev/reference/react/useState)
- [`useEffect`](https://react.dev/reference/react/useEffect)
- [Render and commit](https://react.dev/learn/render-and-commit)
- [State as a snapshot](https://react.dev/learn/state-as-a-snapshot)
