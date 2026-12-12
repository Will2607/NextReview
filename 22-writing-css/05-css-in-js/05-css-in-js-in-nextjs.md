# CSS-in-JS in Next.js

This chapter is the rendering core of the collection. It explains how CSS-in-JS interacts with **Next.js 16**, **React 19**, and the **App Router**. The practical registry example targets **Styled Components v6.4.x** and the traditional Client Component SSR integration.

The examples are references for optional manual integration. This collection does not create `app/layout.tsx`, does not modify Next.js configuration, and does not execute rendering.

## Why CSS-in-JS needs a rendering story

A stylesheet link can be present before HTML is painted. Runtime CSS-in-JS often produces CSS while React renders components. If that CSS is missing from the server response, the browser may paint unstyled markup, then apply styles after JavaScript runs. If server and client disagree about classes or theme, hydration can fail or repair the DOM.

Next.js therefore documents a specific integration pattern for CSS-in-JS libraries used in Client Components in the App Router. Library authors must also support concurrent rendering and streaming. The integration is library-specific. It is not a universal requirement for every styling approach.

## React Server Components and Client Components

A **Server Component** renders on the server and does not ship its component implementation to the browser as client JavaScript. It can fetch data and render markup. It cannot use state, effects, or React context.

A **Client Component** is marked with `"use client"` or imported into a client boundary. Its module is included in the client bundle. It can use state, effects, event handlers, and context. Client Components are still rendered on the server during the initial request, then hydrated in the browser.

This distinction matters for styling:

- A Server Component can import statically generated CSS classes, including Vanilla Extract classes, without becoming a Client Component.
- A Client Component can use runtime styling, context theming, and browser updates.
- Importing a style does not by itself decide the component boundary. The component's own behavior and the library version do.

## Server-Side Rendering is a different concept

**React Server Components** describe where a component runs and what it is allowed to do.

**Server-Side Rendering** describes producing HTML on the server for a render pass.

These are not the same thing. A Client Component can participate in server-side rendering before being hydrated in the browser. During that server pass, the Client Component produces HTML. If it uses runtime CSS-in-JS, its styles may need to be collected during that pass so the HTML includes the CSS.

A Server Component also renders on the server, but it does not hydrate as a client instance of itself. Its styling path depends on the library. In Styled Components v6.3 through v6.7, Server Components may emit their own style tags. That path is separate from the Client Component registry.

## Static rendering, dynamic rendering, and streaming

**Static rendering** produces output that can be reused, such as a prerendered marketing page. Styles needed by that output must still be present in the generated result.

**Dynamic rendering** produces output for a request, such as personalized booking state. Runtime styles must be collected for that request's rendered tree.

**Streaming** sends HTML in chunks as rendering completes. A slow flight search can stream later results while the shell is already visible. CSS-in-JS integration must account for styles produced by each chunk, not only for a single finished HTML string.

**Suspense** lets part of the tree wait while a fallback is shown. Styles for the fallback and for the later content both need to reach the document. A styling integration that assumes one complete render can miss rules that appear when suspended content resolves.

## Hydration

Hydration attaches client React behavior to HTML that was rendered on the server. The first client render must match that HTML.

For CSS-in-JS, matching includes:

- The same generated class names for the same initial props.
- The same initial theme.
- Style tags or stylesheet links that the client can adopt rather than duplicate incorrectly.

A mismatch can cause React to warn, replace markup, or briefly show the wrong appearance. Deterministic class generation and a deterministic initial theme reduce that risk.

## The React Server Component payload

The Server Component payload carries the rendered Server Component result and references to Client Components that the browser must hydrate. It is not a stylesheet.

Next.js notes that extracting CSS rules through a top-level Client Component registry is more efficient in part because it avoids regenerating styles on later server renders and prevents those styles from being sent in the Server Component payload. Styles belong in the HTML style output, not as an accidental part of the component payload.

## Why some runtime libraries need special integration

Concurrent rendering can pause, resume, or abandon work. Streaming can emit HTML before the whole tree is finished. A runtime library that inserts styles only after the client mounts will miss the server HTML. A library that collects styles only for a single synchronous `renderToString` pass may miss streamed chunks.

The integration must therefore:

- Collect styles produced during server rendering.
- Insert those styles into the HTML stream before the content that uses them is painted.
- Avoid sharing one stylesheet collector across concurrent requests.
- Let the library take over in the browser after hydration.

## Style collection, insertion, ordering, and duplication

**Style collection** records the CSS rules produced while the tree renders on the server.

**Style insertion** writes those rules into the response, traditionally into the document so they appear before the content that uses them.

**Style ordering** determines which rule wins when specificity is equal. Definition order, insertion order, and later streaming chunks can all affect order. Components should not depend on accidental order when a clearer specificity or ownership rule is available.

**Style duplication** happens when the same rule is emitted more than once, or when the client inserts again a rule that the server already sent and the client failed to adopt. Duplication increases CSS size and can make debugging harder.

**Stylesheet isolation** keeps one request's collected styles from leaking into another request. A module-level `ServerStyleSheet` shared across requests would mix CSS between users and produce incorrect HTML.

**Deterministic class names** keep server HTML and client hydration aligned. Compiler support for Styled Components contributes stable identifiers.

## Flash of Unstyled Content

A flash of unstyled content happens when markup appears before the CSS that should style it. For runtime CSS-in-JS, that usually means the server response omitted the collected styles, or the client rendered before styles were inserted.

Including collected styles in the server HTML lets the browser apply them with the first paint. The registry exists largely to make that possible for Client Component styles.

## Hydration inconsistencies

Hydration inconsistencies appear when the server output and the first client render differ. Theme selection from browser storage during the first render is a common cause. Non-deterministic class names are another. Rendering a different availability style on the client because of a browser-only value is a third.

The initial render should depend only on values that the server and the client both know.

## Traditional Styled Components registry

For Styled Components v6 Client Component SSR in the App Router, Next.js documents a registry component. `examples/nextjs-integration/StyledComponentsRegistry.tsx` is an educational reference implementation of that pattern.

### ServerStyleSheet

`ServerStyleSheet` is the Styled Components collector for server rendering. During SSR, styled components write their rules into the sheet associated with the render. After collection, `getStyleElement()` returns React elements representing the collected style tags.

Each request needs its own sheet. The sheet is a collector for one render tree, not a process-wide cache.

### StyleSheetManager

`StyleSheetManager` directs styled components to use a specific sheet. During server rendering, the registry wraps children with `StyleSheetManager` and passes the server sheet instance. Styled descendants then contribute their CSS to that collector.

The official Next.js example uses the manager only on the server. In the browser, the registry returns its children without that server sheet, and Styled Components inserts styles through its client path.

### useServerInsertedHTML

`useServerInsertedHTML` is provided by Next.js. It registers a callback whose result is inserted into the server HTML. The registry uses it to emit the collected style elements and then clear the collected rules.

This hook is the framework bridge between React rendering and the streamed document. Application components should not invent a parallel insertion mechanism.

### Lazy useState initialization

The registry creates the stylesheet with lazy `useState` initialization:

```tsx
const [styledComponentsStyleSheet] = useState(() => new ServerStyleSheet());
```

The initializer function runs once for that component instance. A new sheet is not created on every render. The sheet is also not created at module scope, which would share it across requests.

### The client component boundary

The registry uses `"use client"` because it calls `useState` and `useServerInsertedHTML`. Those are client-side React and Next.js hooks. The registry must be a Client Component to use them.

That boundary does not convert the entire application into Client Components. A Client Component can receive Server Component output as `children`. Those children remain Server Components. They are rendered on the server and passed through the client wrapper.

### Stylesheet collection

During server rendering of Client Components, styled descendants write rules into the sheet managed by `StyleSheetManager`. Collection happens as those components render, including work that streaming performs in chunks.

### Style flushing

Flushing reads the collected style elements and clears the sheet so the next insertion does not repeat rules that were already emitted.

The official pattern is:

```tsx
useServerInsertedHTML(() => {
  const styles = styledComponentsStyleSheet.getStyleElement();
  styledComponentsStyleSheet.instance.clearTag();
  return <>{styles}</>;
});
```

Clearing after flush matters during streaming. Each chunk should contribute the styles collected since the previous flush, not the entire history of the request.

## Conceptual diagram

```text
Incoming request
    |
    v
Next.js server rendering
    |
    v
Client Component SSR with style registry
    |
    v
Style collection
    |
    v
Style insertion into HTML stream
    |
    v
Browser receives HTML and CSS
    |
    v
Client hydration and runtime updates
```

**Incoming request.** The browser or a prerender asks Next.js for a route. The server begins rendering the App Router tree for that request.

**Next.js server rendering.** Layouts and pages render. Server Components produce their output. Client Components are also rendered to HTML for the initial response.

**Client Component SSR with style registry.** The registry, placed around the tree that contains styled Client Components, provides the server sheet during this pass.

**Style collection.** Styled Client Components evaluate their styles and write CSS rules into the request-local sheet.

**Style insertion into HTML stream.** `useServerInsertedHTML` emits the collected style elements into the HTML stream and clears the sheet. During streaming, later chunks can append styles collected after the previous flush.

**Browser receives HTML and CSS.** The browser can apply the included CSS while painting the server HTML, which avoids waiting for client JavaScript to generate the first styles.

**Client hydration and runtime updates.** React hydrates Client Components. After hydration, Styled Components manages further dynamic styles in the browser. Later client renders insert styles through the library's client path rather than through the server sheet.

## A registry is not universal

A registry is not required for every CSS-in-JS library or every version of Styled Components.

Vanilla Extract emits CSS during the build, so the App Router registry pattern is not its integration model. It needs bundler plugin integration instead.

Styled Components v6.0 through v6.2 rely on the Client Component registry approach in the App Router.

Styled Components v6.3 and later can render styled components in Server Components. In v6.3 through v6.7, those Server Components may emit their own style tags and do not need the registry for that server emission. A registry is still needed to collect styles from Client Components during SSR.

Later versions may change that behavior. Current Styled Components documentation describes v7 routing Server Component styles through the registry and removing inline style tags. That is outside the v6.4.x baseline used here.

Not all Styled Components usage requires the `"use client"` directive. The registry itself needs it. A styled Server Component in v6.3 or newer does not need `"use client"` solely because it uses the library. A component that uses state, effects, or context still needs a client boundary for those React features.

## Styled Components v6.4.x server behavior

For the selected reference version:

- The registry collects styles from Client Components during SSR.
- Native styling support in React Server Components is a separate path introduced in v6.3.
- Server Components may emit their own style tags.
- Those inline style tags are real DOM nodes. They can affect structural selectors such as `:first-child`, `:last-child`, and `:nth-child()`, because the style tag counts as a child. `:first-of-type` and `:nth-of-type()` avoid that counting problem. v6.4 also provides `stylisPluginRSC`, which rewrites those child-index selectors. The plugin depends on CSS Selectors Level 4 `of S` syntax, and unsupported browsers drop the rewritten rule.
- `ThemeProvider` cannot distribute context inside Server Components. Client theming remains the context-based path. CSS custom properties are the appropriate sharing mechanism across that boundary.

The flight card example uses the Client Component path deliberately, so the registry discussion has a matching component model. That example is not a claim that every styled component must be a Client Component.

## Why wrapping children does not convert the application

The root layout can remain a Server Component and render:

```tsx
<StyledComponentsRegistry>{children}</StyledComponentsRegistry>
```

`children` can be Server Component output. Passing that output through a Client Component does not turn the passed tree into client modules. Only modules imported into the client boundary become part of the client bundle.

This is why the registry can sit near the root without forcing every page to become a Client Component.

## useInsertionEffect

React provides `useInsertionEffect` for CSS-in-JS library authors who must inject styles before layout effects run. It runs on the client. It does not run during server rendering.

Server style collection must happen during rendering, because effects do not run on the server. `useInsertionEffect` is not a substitute for the server-side style collection mechanism. Application code also should not call it to recreate what the library and the registry already do.

## Manual integration requirements

Manual integration is optional and is not performed by this collection.

Reference dependency installation:

```bash
npm install styled-components
```

Styled Components v6 includes TypeScript definitions. Do not install `@types/styled-components` for this version.

Compiler configuration, shown only as documentation:

```ts
const nextConfig = {
  compiler: {
    styledComponents: true,
  },
};
```

The compiler option and the style registry have different responsibilities.

The **compiler option** enables the Next.js Styled Components transform. It supports stable class generation, server rendering identifiers, display names, and related compile-time behavior. The Next.js compiler documentation notes that `ssr` and `displayName` transforms are the main requirement for using Styled Components in Next.js.

The **style registry** collects CSS produced while Client Components render on the server and inserts that CSS into the HTML stream. The compiler does not collect those rules by itself.

Illustrative root layout integration, shown only inside this documentation:

```tsx
import type { ReactNode } from "react";
import StyledComponentsRegistry from "./StyledComponentsRegistry";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <StyledComponentsRegistry>{children}</StyledComponentsRegistry>
      </body>
    </html>
  );
}
```

A real integration would place the registry in the application's layout and keep the registry file in the application source. This collection does not create or modify `app/layout.tsx`.

If themed examples are integrated, `theme.d.ts` must be included in the TypeScript program, and existing `DefaultTheme` augmentations must be checked for conflicts. Themed client components must render under the theme provider.

## Next.js 16 bundler behavior

Starting with Next.js 16, Turbopack is the default bundler for `next dev` and `next build`. Webpack remains available as an alternative, including through the `--webpack` flag.

Library compatibility depends on the specific library and version. A compiler option implemented by Next.js is not the same thing as a bundler plugin required by a CSS extraction library. Styled Components integration in Next.js is centered on the compiler transform and, for Client Component SSR, the registry. Vanilla Extract integration depends on its Next.js plugin and on the bundler path that plugin configures.

## Runtime compatibility

Styled Components documentation states that its server-side rendering requires the Node.js runtime and that the Edge runtime is not supported for that server rendering path. An application that renders styled components on the server should use the Node.js runtime for that work.

The same documentation advises against listing `styled-components` in `serverExternalPackages`.

These constraints belong to the library's server rendering behavior. They are separate from whether a Client Component can later hydrate in the browser.

## Advantages and limitations

The registry makes Client Component runtime styles available in server HTML and during streaming. It adds a required integration point and a client boundary at the registry itself.

Native Server Component styling reduces the need to mark styled modules as client modules, but it introduces its own style emission behavior and does not restore context theming.

## Architectural implications

Decide the rendering boundary before adopting a runtime library. Collect Client Component styles during SSR when the first paint must be styled. Keep stylesheet instances request-local. Keep the initial theme deterministic. Do not treat Server Components and SSR as interchangeable terms.

The next chapter studies zero-runtime CSS-in-JS, where extraction happens before the request is rendered.
