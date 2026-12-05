# Component Composition: Practical Comparison

## 1. Module graph versus component tree

| Structure | What it records | Composition consequence |
| --- | --- | --- |
| Module dependency graph | `import` edges between files. | `"use client"` and `server-only` apply here. |
| Component (render) tree | Parent/child JSX usages. | A Server Component usage can sit **visually** under a Client Component if the **parent Server Component** created that element. |

`InteractivePanel` does not import `FareConditions`. The server parent does.

## 2. Server rendering Client Components

A Server Component may import `PassengerSelector` and keep `FlightSummary` on the server. The parent does not become a Client Component.

## 3. Serializable props versus unsupported values

| Value from a Server Component | Crosses into a Client Component? |
| --- | --- |
| `string`, `number`, `boolean`, `null`, plain objects/arrays of those | Yes, when they are the intended public fields. |
| `Date`, `Map`, `Set`, React elements, Server Function references | Supported by RSC serialization; still not automatically safe to disclose. |
| Ordinary server callbacks, class instances, non-global symbols | No. Keep callbacks among Client Components, or use a Server Function. |

## 4. Direct imports versus server-provided children

Importing a **server-only** module from `"use client"` is invalid. Passing `<FareConditions />` as `children` is valid because the **server file** imports both sides.

## 5. Children versus named slots

`children` is one `ReactNode` hole. `header` / `details` are extra holes of the same kind. Neither is a Parallel Route.

## 6. Local state versus shared context

`PassengerSelector` owns quantity. `CurrencyProvider` shares USD/EUR among **client** descendants. Context updates do not re-run Server Components.

## 7. Large versus focused client boundaries

A `"use client"` root layout can enlarge the browser graph. Put the directive on the interactive leaf. Smaller files are not automatically faster.

## 8. Supported and unsupported patterns

Supported: server parent → client island; DTO props; server `children`/slots; client provider wrapping mixed children. Unsupported: client import of `server-only`; server `onClick` closures as props; `useContext` in a Server Component.

## 9. Reproducible testing

Create a **temporary** `app/study/composition/page.tsx` in an existing App Router app. Adjust the import path. Do not add that file to this lesson folder.

```tsx
import { CurrencyPreferenceSummary, CurrencyProvider, CurrencySelector } from "../../../20-rendering/03-composition/examples/client-context-provider";
import { PassingPropsExample } from "../../../20-rendering/03-composition/examples/passing-props";
import { FlightCompositionPage } from "../../../20-rendering/03-composition/examples/server-client-composition";
import { ServerChildrenExample } from "../../../20-rendering/03-composition/examples/server-component-as-children";

function ServerProvidedContent() {
  return <p>Published itinerary copy stays a Server Component.</p>;
}

export default function Page() {
  return (
    <main>
      <FlightCompositionPage />
      <PassingPropsExample />
      <ServerChildrenExample />
      <CurrencyProvider>
        <CurrencySelector />
        <ServerProvidedContent />
        <CurrencyPreferenceSummary />
      </CurrencyProvider>
    </main>
  );
}
```

Verify: quantity 1–9 and `quantity * 120`; View Source / RSC payload must not include `Crew rotation note`; expanding **Fare conditions** shows rules without a new catalog import from the client module; server logs may print `getFareConditions` (count is not guaranteed); USD/EUR updates both selector and summary while itinerary copy stays put; `interactive-client-component.tsx` still does not import the server examples. Delete the route after the study.
