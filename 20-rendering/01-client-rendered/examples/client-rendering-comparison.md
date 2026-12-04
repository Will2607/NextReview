# Client Rendering: Practical Comparison

## 1. Client Components versus client-side rendering

| Concept | Responsibility | Typical outcome |
| --- | --- | --- |
| Client Component | A module on the client graph after `"use client"`. | May emit initial HTML, then hydrate and handle events. |
| Client-side rendering | Produce or update UI in the browser. | Runs after JS loads: hydration updates, `setState`, `ssr: false` widgets. |

A passenger selector is a Client Component even while the first HTML still shows `1`.

## 2. Default initial rendering versus `ssr: false`

```text
Default Client Component          Browser-only (ssr: false)

Server HTML includes markup       Server HTML omits the widget
        |                                  |
        v                                  v
Browser paints that HTML          Placeholder / loading UI
        |                                  |
        v                                  v
Hydrate existing nodes            Load chunk, render in the browser
```

Explanation: `ssr: false` applies to the **dynamic import**, not the whole page. Surrounding copy can still prerender.

## 3. Hydration versus later re-rendering

| Phase | What React does | What the passenger UI shows |
| --- | --- | --- |
| Hydration | Connects handlers to existing HTML. | The server’s `1` becomes clickable. |
| Re-render | Runs the component again after `setState`, then commits diffs. | Quantity and derived total change. |

Hydration is not `hydrateRoot` in app code. Next.js owns that step.

## 4. Event handlers versus effects

| Mechanism | When it runs | Appropriate work |
| --- | --- | --- |
| Event handler | User gesture after hydration (or on a browser-only tree). | `setQuantity`, writing a validated `localStorage` value. |
| Effect | After client commit; skipped during server HTML. | Read storage or subscribe to `resize`. |

Do not read `window` while rendering a prerendered component.

## 5. State versus derived values

`quantity` is state because the user changes it. `quantity * 120` is computed each render. Storing that total in a second state plus `useEffect` duplicates a value React can already calculate.

## 6. Safe versus unsafe browser API access

| Access pattern | Result |
| --- | --- |
| `window.innerWidth` during prerendered render | Can throw on the server; unsafe. |
| `typeof window !== "undefined" ? localStorage.getItem(...) : "economy"` | No ReferenceError, still a hydration mismatch if values differ. |
| Deterministic initial state, then `useEffect` / `useSyncExternalStore` | Server and hydration match; browser data appears on a later client render. |
| `ssr: false` dynamic import of `BrowserViewportDetails` | Component never prerenders; render-time `window` is documented only for that path. |

## 7. Practical verification

Copy or import the examples from an existing App Router file such as `app/client-rendering-study/page.tsx`. Adjust the relative path from that file. Do not add a second Next.js project in this repository.

```tsx
import { FareDetailsToggle } from "../../20-rendering/01-client-rendered/examples/basic-client-component";
import { TravelPreferences } from "../../20-rendering/01-client-rendered/examples/browser-apis";
import { ClientSideRenderingExample } from "../../20-rendering/01-client-rendered/examples/client-side-rendering";
import { PassengerSelector } from "../../20-rendering/01-client-rendered/examples/client-state-and-events";
import { HydrationSafeViewport } from "../../20-rendering/01-client-rendered/examples/hydration-mismatch";

export default function ClientRenderingStudyPage() {
  return (
    <main>
      <FareDetailsToggle />
      <PassengerSelector />
      <TravelPreferences />
      <HydrationSafeViewport />
      <ClientSideRenderingExample />
    </main>
  );
}
```

Do **not** import `BrowserViewportDetails` on this page. That export reads `window` during render and is only safe behind `ssr: false`.

Checks:

1. **View Page Source** for `Economy fare`, `Passengers`, and `Browser-only widget`. Treat **Elements** (live DOM) as different from **View Source** (original HTML).
2. After hydration, expand fare details and confirm `aria-expanded` flips.
3. Decrease stays disabled at 1; Increase stays disabled at 9.
4. Quantity `2` shows **USD 240** without a stored total.
5. Choose Business, reload: `next-review:cabin-preference` in Application → Local Storage should restore Business when storage works.
6. `HydrationSafeViewport` starts with the placeholder, then a pixel width; resize updates it.
7. `ssr: false`: source should not treat `Browser-only viewport:` as prerendered markup; the loading paragraph may appear first.
8. Console should not show hydration warnings from these examples.

Use DevTools **Elements** for the live DOM, **Console** for hydration warnings, **Application** for `localStorage`, and **Network** only as a hint that extra JS loaded—do not depend on a specific chunk URL.

Strings inside RSC payloads or script tags are **not** proof of prerendered UI. `tsx` cannot hydrate React or prove `ssr: false`.
