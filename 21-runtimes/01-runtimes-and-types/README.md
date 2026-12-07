# Runtimes and Runtime Types in Next.js

JavaScript source describes work an application intends to perform. That description is not, by itself, an executable program that can accept an HTTP booking request, talk to a database, or mint an identifier. Something must load the source, evaluate it, and expose the surrounding capabilities those operations need. That surrounding environment is a **runtime**. This lesson introduces runtimes as they appear in Next.js 16 App Router with TypeScript. Cache Components stay disabled so the traditional `runtime` route-segment examples remain the documented previous model. Dedicated Node.js Runtime and Edge Runtime lessons follow later; this page only prepares the mental model.

## 1. Why Applications Need a Runtime

A TypeScript or JavaScript file is a text of instructions. Those instructions become useful only when a host can allocate memory, schedule timers, open sockets, and map language values onto operating-system resources. Arithmetic such as computing a fare total lives entirely in the language. Receiving a booking POST, reading a configuration file, calling `fetch` against an internal service, and generating a cryptographically strong identifier do not. Each of those steps needs a host that implements HTTP, files, networking, or crypto.

Consider a compact airline product. The interface displays published flight numbers. A Route Handler accepts a booking attempt. A Server Component retrieves schedule data. A Server Action creates a public confirmation token. Configuration tells the process which catalog host to call. The language can express loops and objects for all of that, but the language specification does not define “listen on port 3000” or “read `/etc`”. Those verbs belong to the environment that runs the code.

Different environments expose different verbs. A browser can query the DOM. A Node.js process can import `node:fs` when the deployment actually mounts a writable disk. A more restricted server runtime may offer `Request` and `Response` but not a POSIX filesystem. Choosing where code runs is therefore not an aesthetic preference. It is a statement about which capabilities the product is allowed to assume.

## 2. What Is a Runtime Environment?

A **runtime environment** is the combination of a JavaScript engine, host-provided APIs, and the infrastructure that actually schedules the process. The **engine** compiles and executes the language. **V8**, the engine used by Chromium and by Node.js, is one example: it understands functions, objects, Promises, and `async`/`await`. It does not, by itself, know how to open a TCP connection or write a file. Those operations arrive through **host APIs** that the runtime attaches around the engine.

The engine and the runtime are therefore not interchangeable names. The engine evaluates JavaScript. The runtime is the engine plus the libraries, globals, and system bindings that make a particular kind of program possible. Node.js is a runtime that embeds V8 and adds modules such as `node:process` and `node:fs`. A browser is a different runtime that embeds an engine (often V8, JavaScriptCore, or SpiderMonkey) and adds `document`, `window`, and DOM events. The same `const total = quantity * 120` is valid in both. `document.querySelector("main")` is only meaningful where a DOM exists.

```text
How source becomes running work

JavaScript source code
        |
        v
Runtime environment
        |
        +-- JavaScript engine (for example V8)
        |
        +-- Host-provided APIs (fetch, files, DOM, ...)
        |
        v
Underlying execution infrastructure
(process, container, serverless worker, browser tab)
```

Explanation: source enters a runtime. The engine executes language constructs. Host APIs reach outward. The infrastructure underneath decides whether that process is long-lived, short-lived, or a tab. Next.js does not replace this stack; it selects which server-side stack a route is allowed to assume.

## 3. JavaScript Language vs Runtime APIs

Language features are defined by ECMAScript: variables, functions, arrays, objects, Promises, and `async`/`await`. If the engine implements that language version, those constructs behave. **Runtime APIs** are extra globals and modules the host chooses to provide: `fetch()`, `setTimeout()`, filesystem functions, `Request`, `Response`, and browser DOM methods.

That split produces a failure mode that TypeScript will not catch for you. `const total = 100 * 2` is pure language and succeeds in Node.js, Edge-compatible workers, and browsers. `document.querySelector("main")` is equally valid TypeScript if DOM types are on the compilation path, yet it throws in a Node.js Route Handler because no document exists there. Conversely, `import { readFile } from "node:fs/promises"` type-checks in a Node project and is unavailable in the Edge Runtime documented by Next.js.

The practical implication is the rest of this lesson: compatibility is about **which APIs exist at execution time**, not about whether the file compiled.

## 4. Runtime Environments in Next.js

The Rendering block showed that Server Components, server HTML generation, Route Handlers, Server Actions, and server data fetching all run away from the visitor’s tab. That work still needs a JavaScript runtime on the server. Next.js currently describes two **server** runtime types: the **Node.js Runtime** (default) and the **Edge Runtime** (a smaller, Web-standard-oriented environment). The visitor’s browser is a third environment, used for Client Components after HTML and the RSC Payload arrive. Exporting `runtime` on a route does **not** choose the passenger’s browser. It only selects how Next.js executes that **server** segment.

```text
Where Next.js code can run

Next.js application
        |
        +-- Server-side execution
        |         |
        |         +-- Node.js Runtime (default)
        |         |
        |         +-- Edge Runtime (restricted APIs; route `runtime = "edge"` is deprecated in Next.js 16)
        |
        +-- Browser-side execution
                  |
                  v
            Client Components (hydration, events, DOM)
```

Explanation: server runtimes host Server Components, Route Handlers, and Server Actions. The browser hosts Client Component JavaScript. Confusing those two planes leads people to set `runtime = "edge"` expecting Client Components to “run at the edge,” which is not what the option does.

This lesson keeps Cache Components disabled. When that flag is enabled, Next.js 16 requires Node.js and **rejects** the `runtime` route-segment export entirely, including `runtime = "nodejs"`. Traditional `export const runtime` examples therefore assume the previous model.

## 5. Introduction to Node.js Runtime

**Node.js** is a general-purpose JavaScript runtime: V8 plus a standard library for processes, networking, and files, plus the npm ecosystem. Next.js uses it as the **default server runtime** because most application servers need that breadth. Modern Node.js also implements many Web Standard APIs (`fetch`, `Request`, `Response`, `URL`), so portable HTTP logic can run there without Node-only imports.

An airline backend that must call a booking SDK built on `node:https`, native addons, or `node:fs` is a typical Node.js case. If that SDK—or any package it depends on—requires Node.js APIs, the route that imports it belongs on the Node.js Runtime. Node.js generally offers the widest server-library compatibility, with three caveats that matter in production. Not every npm package is compatible with every Node version or with every Next.js bundling constraint. A filesystem API existing in Node.js does not mean the deployment mounted a durable disk; serverless and container filesystems are often ephemeral. Runtime capability and infrastructure permission are different questions: `node:fs` can exist while the platform forbids writes.

This section does not replace the dedicated Node.js Runtime lesson. It only establishes why Node.js is the default and why “it compiled” is not the same as “the host will let this process keep a file.”

## 6. Introduction to Edge Runtime

The **Edge Runtime** is a more restricted server-side JavaScript environment. Next.js documents it as a subset centered on Web Standard APIs rather than the full Node.js standard library. Typical supported surfaces, which you must still confirm against the [current Edge Runtime reference](https://nextjs.org/docs/app/api-reference/edge), include `Request`, `Response`, `Headers`, `URL`, `fetch()`, supported Web Crypto, `TextEncoder`, and Web Streams. Node.js-specific modules such as `node:fs` are not generally available. Packages that import those modules, or that use `require`, `eval`, or certain WebAssembly compile paths, fail there.

A lightweight public endpoint that reads `flightNumber` from a query string, looks up an in-memory catalog, and returns JSON can often be expressed with `Request` and `Response` alone. That shape does not, by itself, require Node.js. It also does not, by itself, require Edge. Node.js can run the same Web Standard code.

Geographically distributed execution is a **possible** property of some platforms that host small isolates. Selecting Edge Runtime in a route file does **not** automatically place the function next to every passenger. Location is a deployment-platform decision. This lesson does not claim that Edge is always faster than Node.js; latency is measured, not inferred from the runtime name.

In Next.js 16, `export const runtime = "edge"` on pages, layouts, and Route Handlers is **deprecated**. The framework still documents the Edge API surface, and a later lesson treats Edge in depth. For new App Router work, Node.js is the default and the supported general choice. Cache Components, if enabled later, does not support Edge at all.

## 7. Web Standard APIs

**Web Standard APIs** are interfaces specified for the web platform and increasingly implemented outside browsers. When Node.js, a browser, and the Edge Runtime all implement `URL` and `Response`, application code can parse a query string and return JSON without importing `node:http`. That portability is valuable. It is not a guarantee that every browser API exists on the server, nor that Next.js caching, streaming, and ISR behave identically wherever `fetch` exists.

A **Request** represents an incoming HTTP call: method, URL, headers, and body. A **Response** is what you send back: status, headers, and body. **Headers** is the structured header map on either object. **URL** parses an address into origin, pathname, and search string. **URLSearchParams** reads and updates that search string (`flightNumber=AE1001`). **`fetch()`** retrieves a resource with the same Request/Response model. **TextEncoder** turns a JavaScript string into UTF-8 bytes when a cryptographic or streaming API wants bytes rather than UTF-16 strings.

```ts
const url = new URL("https://example.test/api/flights?flightNumber=AE1001");
const flightNumber = url.searchParams.get("flightNumber");
```

The snippet uses language features (`const`) and host APIs (`URL`). It is valid in modern Node.js, in documented Edge Runtime, and in browsers. It still does not register a Next.js Route Handler by itself, and it does not make ISR available on Edge. Standards describe the objects. The framework and the platform describe everything around them.

## 8. Understanding Runtime Compatibility

**Runtime compatibility** is whether your module graph can execute in a given environment. It depends on available APIs, what you import, what those packages import, how the package is implemented and exported (`"exports"` conditions for `node`, `import`, `edge-light`, and so on), what Next.js allows in that runtime, and what the deployment forbids.

A **transitive dependency** is a package you did not import directly. Your file imports a Booking SDK. The SDK imports an internal helper. That helper imports `node:fs`. Your source never mentions `node:fs`, yet the Edge Runtime still rejects the graph.

```text
How a hidden Node.js API reaches a route

Application route
        |
        v
Booking SDK (direct dependency)
        |
        v
Internal helper (transitive dependency)
        |
        v
Node.js-specific API (for example node:fs)
```

Explanation: compatibility is a property of the **whole import graph**. Review the package’s own runtime docs, list required APIs, inspect direct and nested dependencies, run the target runtime, and read `next build` diagnostics. TypeScript checking that `readFile` exists in `@types/node` does not prove Edge will provide `readFile`. Checking only your own `import` lines is equally insufficient. This lesson does not ship a crawler for `node_modules`; the investigation remains a review-and-test process.

## 9. Runtime Configuration in Next.js

Next.js discovers runtime choice through **route segment configuration**: a literal export in a file the App Router already treats as a route.

```ts
export const runtime = "nodejs";
```

Node.js is the default when nothing overrides it, so many routes never write this line. The deprecated alternative is:

```ts
export const runtime = "edge";
```

Those exports belong in supported route files such as `page.tsx`, `route.ts`, and `layout.tsx`. They are not settings you can put in a helper like `lib/runtime.ts` and expect Next.js to honor. The framework statically looks at the route module. Computed values and re-exports are not the documented discovery mechanism; use a string literal in the route file.

The configuration applies to the **segment**, not to each imported component as if every function picked its own isolate. A Server Component imported into an `edge` route (while that option still exists) shares that route’s runtime constraints. Individual React components cannot declare a private server runtime.

```tsx
// app/destinations/madrid/page.tsx
export const runtime = "nodejs";

export default function Page() {
  return <h1>Madrid</h1>;
}
```

```ts
// app/api/flights/route.ts
export const runtime = "nodejs";

export function GET(request: Request) {
  return Response.json({ ok: true, url: request.url });
}
```

`describeRuntime` in the examples is an educational string generator. Calling it does not change how Next.js executes a route.

## 10. Next.js 16 Runtime Restrictions

Framework features constrain runtime choice as much as JavaScript APIs do. In Next.js 16, Node.js is the default server runtime for application rendering. The Edge Runtime API subset is still documented, but `export const runtime = "edge"` on App Router pages, layouts, and Route Handlers is **deprecated**; the documented migration is to remove the export and stay on Node.js. This study tree does not enable Cache Components. If that flag is turned on, Next.js requires Node.js and **does not support** the `runtime` segment config at all—even `runtime = "nodejs"` must be removed.

**Incremental Static Regeneration (ISR)** is supported on the Node.js Runtime and **not** on the Edge Runtime. The route-segment `revalidate` option is **unavailable** with `runtime = "edge"` in the traditional caching model. A public destination page that must regenerate on a timer therefore cannot be moved to Edge as a way to “make ISR happen closer to users.” It needs Node.js and a rendering/cache setup that actually implements ISR.

**`proxy.ts`** is the Next.js 16 replacement for the deprecated `middleware.ts` convention. Proxy runs on **Node.js**. Exporting `runtime` from `proxy.ts` is unsupported and fails the build, including `runtime = "nodejs"`. Older Middleware could run on Edge; that is not the recommended 16 approach, and this lesson does not revive `middleware.ts`. If a codebase still needs Edge-backed Middleware, that is a migration exception documented by Next.js, not the default for new work.

The conclusion is mechanical: pick a runtime only after checking ISR, `revalidate`, Cache Components, and Proxy—not only after checking that `URL` exists.

## 11. Runtime vs Rendering Strategy

A **runtime** is who executes server code. A **rendering strategy** is when HTML and RSC Payload are produced (static, dynamic, streamed). A **component type** is whether a module belongs to the server or client graph (`"use client"`). **Deployment** is the machines, functions, or regions that host those processes.

A public Madrid guide can be statically generated on the default Node.js Runtime. A private booking page can render per request, still on Node.js. Same runtime, different timing. A request-dependent Route Handler could historically set `runtime = "edge"`; that choice still would not describe whether the handler is cached, whether the page streams, or where the platform places the isolate.

The following table complements that distinction. It is not a ranking.

| Decision | What it controls | What it does not control |
| --- | --- | --- |
| Server runtime (Node.js vs Edge) | Which server APIs and npm graphs are legal for that segment. | The passenger’s browser; automatic geographic placement; ISR on Edge. |
| Rendering strategy | Whether output is prerendered, per-request, reused, or streamed. | Whether `node:fs` exists; whether a Client Component hydrates. |
| Component type | Server vs client module graph and which hooks are legal. | Which Node.js version the host runs. |
| Deployment | Process model, region, filesystem durability, limits. | The meaning of `"use client"`. |

These axes are evaluated separately. Putting `runtime = "edge"` on a static marketing page does not magically prerender it, and prerendering a page does not move it to a CDN region by itself.

## 12. Runtime vs Deployment Infrastructure

A runtime is a **JavaScript host**. Deployment is **where that host lives**: a long-running Node.js server, a serverless function that starts per burst of traffic, a container, or a distributed worker program. Node.js can run in all of the first three. An Edge-compatible isolate can run in a vendor’s distributed network. Neither sentence fixes the distance to a particular user.

A traveler in Lima might hit an isolate that is nearby, or one that is not, depending on the platform. The application might then query a database in another region. Total time includes network to the isolate, cold or warm start, application work, network to the database, downstream APIs, and the response path home. Moving compute closer to Lima does not help if every request then waits on a distant catalog. This lesson offers no millisecond claims. Measure in the environment you actually ship.

## 13. Comparing Node.js and Edge Runtime

Node.js is the default Next.js 16 server. It exposes Node built-ins, a large npm surface, Web Standard APIs in modern versions, and framework features such as ISR. It can use the filesystem **when the host provides one**. Startup cost and memory depend on the deployment: a warm long-lived process behaves unlike a cold serverless worker.

The Edge Runtime offers a documented Web Standard subset, rejects typical `node:*` built-ins, and accepts npm packages only when they stay within that subset (ES modules, no native Node APIs). It does not support ISR. Next.js 16 deprecates selecting it via route `runtime = "edge"`. Initialization can be smaller on some platforms, which is a **platform** property, not a reason to assume every Edge invocation is faster than every Node.js invocation.

| Topic | Node.js Runtime | Edge Runtime (as documented) |
| --- | --- | --- |
| Default in Next.js 16 | Yes. Application rendering uses it unless a deprecated override remains. | No. Route `runtime = "edge"` is deprecated. |
| APIs | Node built-ins plus modern Web Standard APIs. | Documented Web Standard subset; not `node:fs`. |
| npm | Broadest server compatibility, still not universal. | Only packages that avoid Node-specific implementation. |
| Files | APIs exist; durable storage is a deployment question. | No general filesystem. |
| Framework | ISR and `revalidate` belong here in the traditional model. | No ISR; `revalidate` unavailable with `runtime = "edge"`. |
| Proxy | `proxy.ts` is Node.js and cannot set `runtime`. | Not the Proxy runtime in Next.js 16. |
| Typical work | SDKs, files, most Route Handlers, pages, Server Actions. | Historically: small Request/Response handlers. Prefer Node.js unless a dedicated Edge lesson and platform require otherwise. |

The table’s conclusion is not “Edge for speed, Node.js for features.” It is “Node.js is the general Next.js 16 server; Edge is a narrower, deprecated route option whose API limits still matter for compatibility literacy.”

## 14. How to Select a Runtime

Start from the operation, not from a preference for Edge.

Identify the work (persist a booking, answer a public flight lookup, regenerate a destination page, validate a query string). List every API that work needs, including crypto and files. Review **direct and transitive** dependencies. List Next.js features (ISR, `revalidate`, Server Actions, Proxy). Review the platform (filesystem, regions, limits). Think about where data lives relative to compute. Then run the code on the **target** runtime and read the production build.

A booking endpoint whose SDK needs Node.js has no Edge option; Node.js is the only honest choice, and you still validate the SDK on your Node version and host. A public lookup implemented with `handleFlightRequest` is compatible with Web Standard hosts including Node.js; remaining on the default Node.js Runtime is reasonable and avoids a deprecated route export. A destination page that needs ISR must use Node.js; Edge cannot substitute. A validator that only uses `URL` and `Response` can run on Node.js today; moving it to Edge is not required merely because it is compatible.

Edge Runtime is not a prize for writing portable code. The default Node.js Runtime remains appropriate for most App Router servers, including portable HTTP helpers.

## 15. Common Mistakes and Misconceptions

The engine and the runtime are not the same thing. V8 can evaluate a function while the host still lacks `document` or `node:fs`. The implication is that a stack trace saying “undefined is not a function” is often a missing host API, not invalid JavaScript.

JavaScript packages do not work in every runtime. A Booking SDK that compiles against `@types/node` may still import `node:fs` three layers down. The implication is that Edge incompatibility often appears in `next build` diagnostics for a dependency you never imported yourself.

Edge Runtime is not always faster than Node.js. Time spent reaching a distant database, waiting on a cold isolate, or losing ISR can dominate any smaller bootstrap. The implication is that you measure the deployed path instead of ranking runtimes by folklore.

Edge Runtime does not always execute near the user. The `runtime` export does not draw a CDN map. The implication is that a passenger in Lima may still hit a far region if that is how the platform is configured.

Runtime configuration does not control browser JavaScript. Client Components still download and hydrate in the visitor’s tab. The implication is that `runtime = "edge"` cannot replace `"use client"` or `ssr: false`.

TypeScript compilation does not guarantee runtime compatibility. DOM lib types can make `document.querySelector` look legal in a file that Next.js will execute on the server. The implication is that `tsc` and `next build` answer different questions.

Runtime configuration cannot live in an arbitrary utility module. Next.js looks for a literal export in a route file. The implication is that `describeRuntime("edge")` never changes how a page executes.

Client Components and Edge Runtime are not the same concept. One is a module-graph role for interactivity. The other is a restricted **server** isolate. The implication is that a passenger selector does not become “Edge” because it is a Client Component.

Node.js Runtime does not always provide persistent file storage. `node:fs` can exist on an ephemeral serverless disk that disappears after the instance stops. The implication is that booking artifacts belong in a real store, not in `/tmp` hope.

Selecting a runtime does not select a rendering strategy. Node.js can prerender a destination page or render a booking per request. The implication is that ISR, `connection()`, and streaming remain separate decisions.

```ts
// Incorrect: this does not configure a route.
// lib/choose-runtime.ts
// export const runtime = "edge";

// Incorrect: Client Component interactivity is not selected by server runtime.
// export const runtime = "edge";
// "use client";
```

## 16. Consolidation and Key Takeaways

JavaScript engines evaluate language. Runtimes wrap engines with host APIs. Next.js server code runs in Node.js by default, with a documented but restricted Edge subset whose route-level selection is deprecated in version 16. Compatibility follows the import graph. Configuration is a route-segment literal, not a helper module and not a Client Component switch. Rendering time, component graph, runtime, and deployment are four decisions. ISR, `revalidate`, Cache Components, and `proxy.ts` further constrain Edge. The next lesson studies Node.js Runtime in depth; remain on Node.js unless a later Edge lesson and a real platform requirement say otherwise.

- A runtime is the engine plus host APIs plus the process that actually runs your server or browser code.
- Language features such as `async`/`await` do not imply that `fetch`, `document`, or `node:fs` exist.
- Next.js server runtimes execute Server Components, Route Handlers, and Server Actions; they do not select the visitor’s browser.
- Node.js is the default Next.js 16 server runtime and the one that supports ISR in the traditional model.
- Edge Runtime documents a Web Standard subset and does not generally provide `node:fs` or ISR.
- `export const runtime = "edge"` is deprecated on App Router route files; `proxy.ts` is Node.js and cannot export `runtime`.
- Cache Components, when enabled, uses Node.js and forbids the `runtime` segment config.
- Transitive dependencies can make a route Edge-incompatible even when your file never imports `node:*`.
- TypeScript success is not runtime success; `next build` on the target runtime is the relevant check.
- Static rendering, dynamic rendering, and streaming are timing choices; they are not synonyms for Node.js or Edge.
- Geographic latency is a deployment property. Runtime names do not guarantee proximity or speed.
- Portable `Request`/`Response` helpers can still run on the default Node.js Runtime; that is usually the right Next.js 16 choice.

## References

- [Next.js Edge Runtime](https://nextjs.org/docs/app/api-reference/edge)
- [Route Segment Config](https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config)
- [`runtime` segment option](https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config/runtime)
- [Edge Runtime deprecated](https://nextjs.org/docs/messages/edge-runtime-deprecated)
- [Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers)
- [Upgrading to version 16](https://nextjs.org/docs/app/guides/upgrading/version-16)
- [Proxy](https://nextjs.org/docs/app/api-reference/file-conventions/proxy)
- [Caching without Cache Components](https://nextjs.org/docs/app/guides/caching-without-cache-components)
- [Incremental Static Regeneration](https://nextjs.org/docs/app/guides/incremental-static-regeneration)
- [Introduction to Node.js](https://nodejs.org/en/learn/getting-started/introduction-to-nodejs)
- [Node.js `process`](https://nodejs.org/api/process.html)
- [Node.js globals](https://nodejs.org/api/globals.html)
- [MDN Web APIs](https://developer.mozilla.org/en-US/docs/Web/API)
- [MDN Request](https://developer.mozilla.org/en-US/docs/Web/API/Request)
- [MDN Response](https://developer.mozilla.org/en-US/docs/Web/API/Response)
- [MDN URL](https://developer.mozilla.org/en-US/docs/Web/API/URL)
