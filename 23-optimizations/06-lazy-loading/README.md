# Lazy Loading in Next.js

## 1. What is Lazy Loading?

Lazy loading is an optimization technique that delays the loading of a resource until it is required.

In frontend applications, this means that certain components, JavaScript modules, libraries, or assets do not necessarily need to be loaded during the initial rendering of a page.

Consider a financial dashboard containing:

- An account balance.
- Recent transactions.
- Advanced financial charts.
- A report export feature.
- A transaction details modal.

The balance and recent transactions are essential to the initial user experience.

However, advanced reports and transaction details may only be required after the user performs a specific action.

Loading all this functionality immediately can increase the amount of JavaScript that the browser must download, process, and execute.

Lazy loading allows the application to delay non-essential functionality until it becomes necessary.

The main objective is not to eliminate functionality, but to deliver it at a more appropriate time.

---

## 2. Eager Loading vs. Lazy Loading

### Eager Loading

Eager loading makes a dependency available immediately through the normal module loading process.

For example, a component imported using a static import becomes part of the corresponding dependency graph.

```typescript
import { TransactionDetails } from "./TransactionDetails";
```

This does not necessarily mean that every dependency will be placed in a single JavaScript file.

However, the module is an immediate dependency of the importing module rather than a dependency whose loading is explicitly deferred.

### Lazy Loading

Lazy loading allows the application to postpone loading a dependency until a specific condition is met.

For example, a transaction details component could be loaded when the user clicks a transaction.

```text
Initial Page Load
       |
       v
Display Transaction List
       |
       v
User Selects Transaction
       |
       v
Load Transaction Details Component
       |
       v
Render Transaction Details
```

This approach can avoid downloading unnecessary functionality for users who never open the transaction details.

### Comparison

| Eager Loading | Lazy Loading |
|---|---|
| Dependencies are available through the normal loading process. | Dependencies can be loaded when required. |
| Suitable for essential functionality. | Suitable for optional functionality. |
| Can increase initial JavaScript requirements. | Can reduce initial JavaScript requirements. |
| Avoids some deferred loading delays. | May introduce a delay when functionality is first requested. |

Neither approach is universally superior.

Essential functionality should generally be available when the user needs it, while optional and expensive functionality may benefit from deferred loading.

---

## 3. Lazy Loading vs. Code Splitting

Code splitting and lazy loading are closely related, but they solve different problems.

Code splitting divides application output into separately loadable JavaScript files called chunks.

Lazy loading determines when a dependency should become available.

Consider the following conceptual application structure:

```text
Application
    |
    +-- Main Interface
    +-- Reporting Module
    +-- Payment Details Module
    +-- Document Viewer
```

After code splitting, the application could produce:

```text
Main Chunk
Reporting Chunk
Payment Details Chunk
Document Viewer Chunk
```

Lazy loading allows the application to postpone retrieving some of these chunks until the associated functionality is needed.

For example, the document viewer could be loaded only when the user opens a document.

The distinction is important because splitting code into a separate chunk does not automatically mean that its loading will be deferred until user interaction.

A separately generated chunk can still be requested during the initial page load.

Conversely, conditionally rendering a component does not automatically create a separate chunk if that component has been imported statically.

Code splitting concerns the organization of application assets.

Lazy loading concerns the timing of resource loading.

---

## 4. Dynamic Imports

JavaScript supports dynamic module loading through the `import()` expression.

Unlike static imports, dynamic imports can be evaluated at runtime.

### Static import

```typescript
import { generateReport } from "./report-utils";
```

The module is an immediate dependency of the importing module.

### Dynamic import

```typescript
const reportModule = await import("./report-utils");

reportModule.generateReport();
```

The module is requested when execution reaches the dynamic import expression, unless it has already been loaded or otherwise made available.

The `import()` expression returns a Promise that resolves to the module namespace object.

This object contains the exports provided by the imported module.

### How dynamic imports work

1. Application execution reaches the dynamic import expression.
2. The JavaScript runtime or bundler-generated loading mechanism determines how to retrieve the module.
3. Required module resources are loaded if necessary.
4. The module is evaluated.
5. The Promise resolves with its available exports.
6. The application can use those exports.

```text
User Action
     |
     v
Dynamic Import
     |
     v
Module Loading and Evaluation
     |
     v
Promise Resolution
     |
     v
Execute Required Functionality
```

Bundlers such as Turbopack and Webpack can use statically analyzable dynamic imports to generate separately loadable chunks.

However, dynamic imports do not guarantee a new network request every time.

Previously loaded modules, shared chunks, preloading, and browser caching can influence the actual loading behavior.

---

## 5. React.lazy()

React provides the `lazy()` function to defer loading a component's implementation.

It receives a function that returns a Promise containing a React component.

```typescript
const LazyComponent = lazy(() => import("./Component"));
```

React invokes the loading function when it first attempts to render the lazy component.

The imported module is normally expected to provide the component through its default export.

### How React.lazy works

Consider an enterprise dashboard with an advanced reporting component.

The reporting component is not required until the user opens the reports section.

When the component is declared using `React.lazy()`, React receives a reference to a loading function rather than immediately rendering the imported implementation.

When the reports section becomes visible, React attempts to render the lazy component.

If its code is not yet available, rendering temporarily suspends until the import resolves.

```text
Declare Lazy Component
          |
          v
Component Requested by React
          |
          v
Execute Dynamic Import
          |
          v
Component Code Available
          |
          v
Render Component
```

React caches the loading Promise and its resolved value.

Consequently, it does not normally invoke the same lazy component's loading function again whenever the component is rendered.

### Default and named exports

React.lazy expects the loading Promise to resolve to an object containing a `default` component.

A named export can also be used by transforming the resolved module into the expected structure.

### Important architectural consideration

Lazy component declarations should be placed outside component render functions, normally at module scope.

Creating a new lazy component inside another component's render function can introduce unstable component identities and unexpected state resets.

---

## 6. Suspense

Suspense allows React to display temporary content while part of the component tree is waiting for a supported asynchronous dependency.

When combined with `React.lazy()`, Suspense provides a fallback interface while the lazy component's code is being loaded.

For example, an advanced financial chart may display a loading message until its implementation becomes available.

```text
React Component Tree
        |
        v
Suspense Boundary
        |
        +-- Component unavailable
        |       |
        |       v
        |   Display fallback
        |
        +-- Component available
                |
                v
            Render component
```

The fallback can be:

- A loading indicator.
- A skeleton.
- A placeholder.
- A short loading message.

The fallback is displayed only when React needs to wait for the suspended work.

It may not be visible if the required component is already available.

### Suspense is not Lazy Loading

Suspense does not independently divide application code into smaller bundles.

React.lazy and dynamic imports provide the component loading mechanism.

Suspense defines how the interface behaves while React is waiting.

### Suspense and asynchronous data

Suspense can also coordinate supported asynchronous rendering mechanisms, such as those provided by a compatible framework.

However, it does not automatically track every asynchronous operation.

For example, an ordinary fetch request initiated inside `useEffect` does not activate a Suspense boundary merely because the surrounding component is wrapped in Suspense.

### Error handling

A loading fallback represents an operation that has not finished.

It does not represent an import failure.

If a lazy component's import rejects, React can propagate the error to an appropriate Error Boundary.

Applications should therefore distinguish between loading states and error states.

---

## 7. Lazy Loading in Next.js

Next.js supports lazy loading through React mechanisms and its own dynamic component loading API.

The two principal approaches are:

- React.lazy with Suspense.
- next/dynamic.

The `next/dynamic` API integrates dynamic component loading with Next.js rendering behavior.

It allows developers to declare components whose implementations can be loaded separately.

For example, an airline booking application may contain a complex seat selection interface.

The seat selection functionality may not be required when the customer is initially reviewing flight information.

Loading the seat map only when the customer reaches that functionality can reduce unnecessary initial JavaScript.

### How next/dynamic works

The `dynamic()` function receives an asynchronous loader.

```typescript
const SeatMap = dynamic(() => import("./SeatMap"));
```

Next.js can analyze the import and associate it with the corresponding component resources.

The component can then be rendered through the generated dynamic component wrapper.

The `dynamic()` declaration should normally exist at module scope with an explicit, statically analyzable import path.

This allows Next.js to associate the dynamic component with the relevant generated resources and loading behavior.

---

## 8. Loading States with next/dynamic

Next.js allows a loading component to be specified through the `loading` option.

This provides a way to customize the temporary interface displayed while the dynamic component is being resolved.

For example, a document viewer in a healthcare application may display a placeholder while the viewing functionality becomes available.

The important distinction is that this placeholder represents the loading of the component's implementation.

The document viewer might then have its own loading state while retrieving the actual document.

These are separate operations:

```text
Load Document Viewer Component
             |
             v
Render Document Viewer
             |
             v
Retrieve Document Data
             |
             v
Display Document
```

A component loading successfully does not necessarily mean that its required business data is already available.

A well-designed application should represent each loading state according to its actual responsibility.

---

## 9. Conditional Rendering and On-Demand Loading

Conditional rendering determines whether a component should be rendered according to application state.

Consider a product details modal.

The modal is initially closed.

When the user selects a product, the application renders the modal.

If the modal was imported statically, its implementation might already be part of the initial dependency graph, even though the modal was not visible.

Combining dynamic imports with conditional rendering creates an opportunity to defer the component's code until it is required.

```text
Initial Render
      |
      v
Modal Closed
      |
      v
User Clicks "View Details"
      |
      v
Modal Becomes Required
      |
      v
Load Component if Necessary
      |
      v
Render Modal
```

This is particularly useful for components such as:

- Advanced search dialogs.
- Reporting interfaces.
- Payment details panels.
- Document viewers.
- Rich text editors.
- Interactive maps.

However, a component's code may already be available because of another import, a shared chunk, or framework preloading.

Conditional rendering with dynamic imports creates a deferred loading mechanism, but the exact network behavior should be verified with application measurements.

---

## 10. Server-Side Rendering and ssr: false

Client Components in Next.js can participate in the initial server-rendered HTML before being hydrated in the browser.

Lazy loading does not automatically disable this server-side rendering behavior.

Next.js provides the `ssr: false` option to prevent a dynamically imported Client Component from being prerendered on the server.

```typescript
const BrowserOnlyComponent = dynamic(
    () => import("./BrowserOnlyComponent"),
    {
        ssr: false
    }
);
```

### When is this useful?

Some third-party components depend on browser-specific APIs such as:

- window.
- document.
- Browser storage.
- Browser-specific rendering APIs.

For example, a third-party interactive map may attempt to access the document object when its module is initialized.

Those browser APIs are not available during ordinary server-side execution.

Disabling SSR for that specific dynamic component can prevent its implementation from being evaluated as part of server rendering.

### Important limitations

The `ssr: false` option is only supported from Client Components.

It cannot be configured directly inside a Server Component.

Additionally, disabling SSR does not mean that the component will wait for user interaction before loading.

If the component is rendered immediately, its browser-side loading may also begin immediately.

To defer loading until an actual user action, combine the dynamic component with an appropriate rendering condition.

### When should SSR remain enabled?

Server-side rendering should remain available when it provides meaningful benefits and the component is compatible with it.

Examples include:

- Public product information.
- Destination landing pages.
- Important page headings.
- Primary application content.

Disabling SSR unnecessarily can delay content visibility and reduce the benefits of server rendering.

---

## 11. Server Components and Dynamic Imports

The App Router distinguishes between Server Components and Client Components.

Server Components can be rendered on the server without sending their component implementation to the browser.

Client Components provide interactive behavior and require the corresponding client-side JavaScript.

Lazy loading primarily addresses the delivery of client-side components and libraries.

### Dynamically importing a Client Component from a Server Component

Next.js currently documents a limitation when a Server Component uses a dynamic import to load a Client Component.

Automatic client code splitting is not supported in this situation.

A more appropriate architecture for deliberate client-side lazy loading is to place the dynamic import inside a focused Client Component.

```text
Page (Server Component)
        |
        v
Interactive Feature (Client Component)
        |
        v
Dynamic Component Import
        |
        v
Optional Client Functionality
```

### Dynamically importing Server Components

Dynamically importing a Server Component does not lazy-load the Server Component itself in the same way as a Client Component.

Eligible Client Component descendants may be lazy-loaded, and related static resources may be preloaded.

For server-rendered content that should become available progressively, Suspense and server streaming are generally the more relevant mechanisms.

### Architectural recommendation

Keep the surrounding page on the server whenever possible.

Introduce client-side boundaries only where interactive behavior is required.

Then apply dynamic loading to optional and expensive client-side functionality within those boundaries.

---

## 12. Lazy Loading External Libraries

Lazy loading is not limited to React components.

Ordinary JavaScript libraries can also be loaded dynamically.

Consider an e-commerce application that provides an advanced product search feature using a fuzzy-search library.

If the library is not required until the customer performs a search, the application can defer importing it until that action occurs.

The same principle can be applied to:

- PDF generation libraries.
- Spreadsheet export libraries.
- Charting libraries.
- Image editing libraries.
- Document processing tools.

### Loading a reporting library on demand

```text
User Opens Reporting Dashboard
               |
               v
Display Basic Report Information
               |
               v
User Requests Spreadsheet Export
               |
               v
Dynamically Import Export Library
               |
               v
Generate Spreadsheet
```

This can prevent the export functionality from becoming an immediate dependency of the reporting interface.

Because dynamic imports return Promises, applications should handle:

- Loading states.
- Successful module resolution.
- Import failures.
- Errors during the requested operation.

It is important to distinguish loading a library from executing its functionality.

Even when a library has been cached, executing an expensive operation may still require significant processing time.

---

## 13. Resource Loading vs. Data Loading

Lazy loading components is different from lazily retrieving business data.

Consider an airline seat selection feature.

The application may require:

1. The JavaScript implementation of the seat map.
2. Seat availability information from a backend service.

The first requirement concerns component code.

The second concerns application data.

```text
Component Code Loading
          |
          v
Seat Map Implementation

Business Data Request
          |
          v
Seat Availability Information
```

These operations can sometimes execute concurrently, depending on the application architecture.

Lazy loading the seat map does not automatically defer its data request.

Similarly, delaying a data request does not automatically reduce the amount of client-side JavaScript included in the initial bundle.

Engineers must manage these responsibilities independently.

---

## 14. Performance Considerations

Lazy loading can improve initial application performance by reducing unnecessary JavaScript resources and processing work.

Potential benefits include:

- Reduced initial JavaScript transfer.
- Reduced parsing and compilation costs.
- Reduced initial main-thread work.
- More focused route-specific bundles.

However, lazy loading also introduces potential costs.

### Deferred interaction latency

When a user requests functionality that has not yet been loaded, the application may need to download and process its code before responding.

This can introduce a visible delay.

### Additional resource requests

Excessive code splitting and lazy loading can produce many separate chunks.

Loading those chunks may require additional network requests.

### Unnecessary loading boundaries

Applying lazy loading to very small or frequently used components may introduce more complexity than meaningful performance improvement.

### Layout stability

When a lazy component replaces a loading placeholder, the difference in dimensions may cause unexpected layout shifts.

A suitable placeholder should reserve space when the final component's dimensions are reasonably predictable.

### Measuring effectiveness

When investigating lazy loading behavior, engineers should inspect:

- Initial JavaScript requests.
- Resources requested after user interaction.
- Module import chains.
- Component loading delays.
- Main-thread execution.
- Relevant Core Web Vitals.

An optimization should be evaluated through actual application behavior rather than assumptions about bundle size.

---

## 15. Architectural Best Practices

### Prioritize essential functionality

Do not defer components that are fundamental to the initial user experience without a justified reason.

### Lazy load expensive optional functionality

Good candidates include interactive maps, advanced charts, document viewers, rich text editors, and export functionality.

### Keep client boundaries focused

Avoid converting an entire Server Component page into a Client Component merely to lazy-load one interactive feature.

### Declare lazy components at module scope

Maintain stable component identities and statically analyzable import paths.

### Provide appropriate loading and error states

Users should understand when functionality is loading and when an operation has failed.

### Avoid unnecessary SSR disabling

Use `ssr: false` for components that genuinely require browser-only execution.

### Avoid confusing rendering with loading

Conditionally hiding an element does not necessarily prevent its JavaScript from being included in the initial bundle.

### Measure before optimizing

Not every component benefits from lazy loading.

The decision should consider dependency size, frequency of use, rendering requirements, network conditions, and user experience.

---

## 16. Summary

Lazy loading is a mechanism for deferring application resources until they are required.

Dynamic imports provide asynchronous module loading, while React.lazy and next/dynamic allow that mechanism to be applied to React components.

Suspense and loading components help represent the waiting period without confusing it with error handling or business data retrieval.

In Next.js, effective lazy loading requires understanding Client Components, Server Components, server-side rendering, and code splitting.

The architectural objective is to prioritize essential functionality while delaying optional resources when doing so provides a measurable benefit to the user experience.