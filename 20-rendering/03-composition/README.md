# Component Composition in Next.js

**Composition** is building a larger interface from smaller components with focused jobs. Next.js extends ordinary React composition so **Server Components** and **Client Components** can share one tree. This lesson uses the App Router with Cache Components disabled. It is about **how** those components fit together, not a repeat of client or server rendering.

Airline: a flight-details page needs a **summary**, a **passenger selector**, **fare copy**, and **booking preferences**. Those pieces do not share one execution environment.

## 1. Understanding Component Composition

**What:** assemble UI from nested components. **How:** parents render children and pass data through props, children, or slots. **Why:** separation of concerns, reuse, readability, and a clear place for server vs client work. **When:** any non-trivial screen. **Limit:** extra wrappers without a job add noise.

A page that is entirely `"use client"` because one control is interactive is usually the wrong cut.

## 2. Separating Server and Client Responsibilities

| Responsibility | Recommended type | Reason |
| --- | --- | --- |
| Retrieve server-side flight data | Server Component | Runs next to trusted sources; implementation stays off the client bundle. |
| Render non-interactive itinerary copy | Server Component | No state or events; HTML can be produced without client JS for that subtree. |
| Read protected operational notes | Server Component | Privileged fields must not be imported or passed into the client graph. |
| Build a public fare DTO | Server Component | Explicit fields decide what is serializable **and** disclosable. |
| Passenger quantity and click handlers | Client Component | `useState` and `onClick` require the client module graph. |
| Browser APIs (`localStorage`, `window`) | Client Component | Those objects do not exist during server evaluation. |
| Shared currency preference | Client context provider | `createContext` / `useContext` for this pattern belong on the client. |

Interactivity is a **leaf** concern. Importing a Client Component does **not** turn its Server Component parent into a Client Component.

## 3. The Module Graph vs the Component Tree

The **module dependency graph** is which files `import` which files. The **component tree** (render tree) is who appears whose child in the UI. `"use client"` is a **module-graph** boundary. Visually nesting JSX inside a Client Component does **not** rewrite every nested usage into a Client Component.

```text
Module dependency graph

FlightPage.js
  imports FlightDetails.js
  imports InteractivePanel.js  ("use client")
    imports PassengerSelector.js
```

```text
Rendered component tree

FlightPage [Server]
  InteractivePanel [Client]
    FlightDetails [Server]      ← passed as children
    PassengerSelector [Client]  ← imported by the panel module
```

Explanation: `FlightPage` **creates** `<FlightDetails />` and passes that element as `children`. `InteractivePanel` never imports `FlightDetails.js`, so that usage stays a Server Component. Confusing **visual nesting** with **imports** is the usual composition bug. A shared formatter with no environment-specific APIs may run on **both** sides, depending on who imports it.

## 4. Server Components Rendering Client Components

```tsx
export default function FlightPage() {
  return (
    <main>
      <FlightSummary />
      <PassengerSelector initialQuantity={1} unitPrice={120} />
    </main>
  );
}
```

`FlightPage` stays a Server Component. `FlightSummary` can stay server-side. `PassengerSelector` is the client boundary. The parent does **not** need `"use client"`.

## 5. Passing Props Across the Boundary

```tsx
<FareCalculator
  flightNumber="AE1001"
  unitPrice={120}
  initialQuantity={1}
/>
```

Strings, numbers, booleans, `null`, `undefined`, arrays and plain objects of supported values, `Date`, `Map`/`Set` of supported values, supported React elements, and **Server Function** references can cross. React’s RSC serialization is **not** “JSON only.”

Unsupported from a Server Component: ordinary **server-defined callbacks**, unsupported class instances, non-global `Symbol`s. Client Components **in the same client graph** may still pass ordinary functions to each other. A Server Function (`"use server"`) is a serializable **reference**, not a closure over server memory (see Server Actions).

## 6. Safe Data Transfer

**Serializable does not mean safe to disclose.** An internal record may include public fare **and** operational notes. Pass a **DTO** with only fields the Client Component needs. Notes that never leave the server cannot leak through props or the RSC Payload. See Handling Sensitive Data.

## 7. Server Components as Children

```tsx
export function FlightPage() {
  return (
    <InteractivePanel>
      <FlightDetails />
    </InteractivePanel>
  );
}
```

1. The Server Component creates `FlightDetails`. 2. React evaluates that server usage. 3. The **produced representation** is passed as `children`. 4. The Client Component chooses **where** (and whether) to show it. 5. Client state can hide the slot.

`InteractivePanel` does **not** run the original Server Component in the browser. Toggling the panel does **not** re-execute `FlightDetails` on the server. Hiding children also does **not** skip the earlier server retrieval: the parent already created the element. This is **not** lazy server fetching on open.

## 8. Interleaving and Named Slots

**Interleaving** mixes server-produced UI and client islands in one interface. `children` is one slot; named props work the same way:

```tsx
<InteractiveLayout
  header={<FlightSummary />}
  details={<FareInformation />}
/>
```

Type those props as `React.ReactNode`. The client wrapper owns layout and interaction; the server owns the elements it created. That reduces coupling. Named slots here are **not** Parallel Routes.

## 9. Unsupported Import Patterns

```tsx
// Incorrect (documentation only). Do not use in executable files.
// "use client";
// import { PrivateFlightDetails } from "./server-only-flight-details";
```

Importing a module into the **client graph** can pull compatible code into the browser bundle. Lacking `"use client"` does **not** make a file server-only. If it needs Node APIs, secrets, or `import "server-only"`, a client import is invalid. Shared presentational modules **can** be imported from both sides.

Correct pattern: a Server Component imports both and passes the server element as `children` or another supported prop.

## 10. Context Providers

React **context** lets descendant **Client Components** read a shared value without prop drilling. `createContext` / `useContext` for a USD/EUR preference live in a `"use client"` module. A Server Component can **render** `<CurrencyProvider>{children}</CurrencyProvider>`. Wrapping server-provided children does **not** convert them into Client Components. Only client descendants call `useContext`. Server Components **cannot**. Keep the provider close to consumers—not around the entire root layout unless every subtree needs it.

## 11. Client Context and Server Data

Changing currency in client context **re-renders client consumers**. It does **not** re-run Server Components or refresh server HTML. New server output needs a **navigation**, **refresh**, or other framework request—not a context `setState`. Distinguish client state updates, server render requests, and already-produced server output.

## 12. Third-Party Client Components

If a library uses hooks or DOM APIs but omits `"use client"`, wrap it in **your** client module (documentation only; this lesson does not install packages):

```tsx
"use client";
import { ThirdPartyWidget } from "some-library";
export function WidgetWrapper() {
  return <ThirdPartyWidget />;
}
```

The wrapper is the boundary the Server Component is allowed to import.

## 13. Component Granularity and Performance

A **page-wide** `"use client"` can drag layout, markdown, and data helpers into the client graph. **Focused** islands keep hydration and download closer to actual interaction. Smaller components are **not** automatically faster: extra files, props, and wrappers have a cost. Measure bundle and hydration; do not invent numbers.

## 14. Professional Architectural Scenario

```text
Flight booking composition

FlightBookingPage [Server]
  FlightItinerary [Server]
  PublicFareDto → PassengerSelector [Client]
  InteractivePanel [Client]
    FareConditions [Server children]
  CurrencyProvider [Client]
    CurrencySelector [Client]
    Published copy [Server children]
    CurrencyPreferenceSummary [Client]
```

Explanation: the page retrieves itinerary and builds a **public** fare object on the server. Quantity and totals stay in `PassengerSelector`. Expand/collapse is client layout around **already rendered** fare rules. Currency is shared client state; published copy inside the provider is still server-produced. No PNR system lives in these files.

## 15. Best Practices and Common Mistakes

Keep privileged work on the server. Draw the client boundary where events exist. Treat imports and nesting as different graphs. Pass safe, serializable props. Use `children` or slots for server UI. Scope providers. Do not import `server-only` modules from `"use client"`. Do not expect `setState` to re-execute Server Components. Skip wrappers that add no boundary. Measure.

```tsx
// Incorrect: client import of a server-only module.
// "use client";
// import { getInternalFlight } from "./dal";

// Incorrect: server callback is not a serializable Client prop.
// <PassengerSelector onIncrease={() => updateInventory()} />

// Incorrect: Server Components cannot useContext(client context).
// export default function Page() {
//   const value = useContext(CurrencyContext);
// }
```

Instead: Server Component calls the DAL, passes a DTO or children, and lets **client** descendants consume context.

## 16. Key Takeaways

- Composition assigns each piece of UI a focused job and an execution environment.
- `"use client"` cuts the **module graph**; it does not rewrite every visually nested usage.
- A Server Component may import a Client Component without becoming one.
- Props into Client Components must be RSC-serializable; serializable is not the same as public.
- Pass Server Component output as `children` or slots; do not import that server module from the client file.
- Toggling client visibility does not lazily re-run the server child that already produced `children`.
- Client context is for client descendants; wrapping `{children}` does not convert Server Components.
- Updating context does not automatically re-execute Server Components.
- Focused client islands usually beat a page-wide client boundary; measure before claiming a win.
- Shared modules without environment-specific APIs can be imported from both graphs.

## References

- [Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [`use client` (Next.js)](https://nextjs.org/docs/app/api-reference/directives/use-client)
- [`use client` (React)](https://react.dev/reference/rsc/use-client)
- [Server Components](https://react.dev/reference/rsc/server-components)
- [Passing props](https://react.dev/learn/passing-props-to-a-component)
- [Passing data with context](https://react.dev/learn/passing-data-deeply-with-context)
- [UI as a tree](https://react.dev/learn/understanding-your-ui-as-a-tree)
- [`createContext`](https://react.dev/reference/react/createContext)
- [`useContext`](https://react.dev/reference/react/useContext)
