# Edge Runtime in Next.js

## Edge Computing, Runtime Compatibility, and Distributed Execution

The previous lesson studied **Node.js** as Next.js 16’s default **server** runtime: V8, Libuv, files, sockets, crypto, and a wide npm surface. That environment answers a large class of application work. It does not, by itself, answer a different class of questions that appear as soon as an airline product serves travelers on more than one continent. How far does an HTTP request travel before application code runs? What happens if the code that *could* run nearby is not the same code that can talk to the booking database? What does a **restricted** JavaScript host buy you, and what does it cost?

This lesson separates four ideas that marketing language often collapses into the word “edge”:

1. **Edge Computing** — an architectural pattern: run *some* work in distributed locations that may be closer to the requester than a single origin region.
2. **Edge execution environments in general** — the many vendor-specific hosts (isolates, microVMs, regional containers) that actually run that work.
3. **Next.js Edge Runtime** — one framework-specific JavaScript API subset historically available to App Router segments.
4. **`export const runtime = "edge"`** — the historical route-segment switch that selected that subset. Official Next.js 16 documentation marks this option **deprecated**. The recommended migration is to **remove** the export and use the default **Node.js** Runtime.

Deprecation of that switch is **not** deprecation of Edge Computing. A CDN can still cache `madrid.jpg`. A hosting platform can still run Node.js in more than one region. A worker product unrelated to Next.js can still execute `fetch` handlers on a global network. What Next.js 16 no longer recommends for **new** App Router routes is opting those routes into its **Edge Runtime** via `runtime = "edge"`.

This repository’s App Router demo (`05-types-of-routers/02-app-router/demo-app`) uses **Next.js 16.3.3**. The examples in this folder are portable TypeScript that run on **Node.js 22 Web Standard APIs**. They are not a recommendation to re-enable the deprecated flag. They exist so you can understand the APIs, the restrictions, and the architecture well enough to maintain older applications and to design distribution independently of that flag.

---

## 1. Why Edge Computing Exists

A traditional centralized application is easy to reason about. The passenger’s browser in Lima issues an HTTP request. Packets travel across the public internet, through the airline’s DNS and load balancer, and arrive at **application servers** in one region—often the same region as the primary database. If the handler needs a catalog row, a payment service, or an inventory lock, it opens further connections from that region. When the work finishes, the HTTP response travels the reverse path to Lima.

Every hop on that path costs time. **Network latency** is the portion of response time spent in transit rather than in CPU. Distance is not the only contributor—congestion, peering, TLS handshakes, and DNS all matter—but geography is a reliable first-order effect. A round trip between Lima and a US-East region is simply longer than a round trip between two machines in the same building.

Now widen the product. The same airline serves Madrid, London, and Lima from one origin cluster. Static marketing pages, tiny validation endpoints, and inventory-locking booking POSTs all share that cluster. The booking POST *must* talk to a consistent store of seats. The tiny validation endpoint that checks whether `destination` is a three-letter code does **not** need that store. Sending both classes of request across an ocean because “the application lives in Virginia” is a historical accident of centralization, not a law of HTTP.

**Edge Computing** is one architectural response: place *appropriate* operations in **distributed execution locations** that a platform already operates around the world, so some requests complete without a full trip to the origin. The word “appropriate” is doing real work. Moving the **execution environment** closer to the user does not automatically move the **database**, the payment processor, or the Node.js SDK that talks to them. If the nearby function still has to wait on Virginia for every query, the first hop got cheaper and the remaining hops did not.

Airline intuition, before any JavaScript runtime is named:

- Checking that `destination=LIM` is well-formed can complete from an in-memory table anywhere.
- Serving `lima-skyline.jpg` can complete from a cache that never runs booking code.
- Creating a paid reservation still needs the origin of truth for inventory and money.

The rest of this lesson is about the difference between those three, the restricted hosts that sometimes run the first, and why Next.js 16 tells you not to select its Edge Runtime for new routes even when the *architecture* of distributed execution remains relevant.

---

## 2. Understanding Edge Computing

**Centralized processing** means most application logic runs in one region. All Lima, Madrid, and London traffic converges there. Operations that only need local CPU still pay the transcontinental path.

**Regional processing** means several large regions (for example one in South America and one in Europe). A traveler may hit a nearer *continent* without hitting a machine in their city. Failover and data replication become real design problems, but the number of locations is still small.

**Distributed edge processing** means many smaller **execution locations**—compute capacity placed in **points of presence (PoPs)**. A PoP is a network site a provider uses to terminate traffic near metropolitan areas: routers, caches, and sometimes a JavaScript host. The **origin** remains the primary application and data plane you operate (the booking cluster, the source of truth). **Geographic proximity** means a shorter path from the user to **that PoP**, not a shorter path from the PoP to your database.

```text
Distributed execution (conceptual)

Users in Lima, Madrid, and London
        |
        v
Distributed execution locations (PoPs)
        |
        v
Central application services (origin servers, databases)
```

Read the diagram top to bottom. A browser in Lima sends HTTP. The provider’s network may accept that request at a nearby PoP. If the operation is a lookup in a tiny in-memory table, the PoP can respond and the origin never runs. If the operation is `SELECT` on a booking row that lives only in Virginia, the PoP still opens a long-distance connection; the user-to-runtime hop shrank, the runtime-to-data hop did not.

Two consequences follow immediately.

First, Edge Computing is an **infrastructure pattern**, not a JavaScript engine and not Next.js’s `runtime` export. A platform can run **Node.js** in many regions and still be doing a form of distributed execution. A platform can offer a restricted isolate API in many PoPs. Those are different products that happen to share a geography story.

Second, **actual** placement depends on the hosting platform: anycast routing, capacity, health, and configuration. Next.js cannot promise that a given request ran in Lima because a file once contained `runtime = "edge"`. You verify placement in the deployed environment, or you do not claim it.

---

## 3. Edge Computing vs CDN

A **Content Delivery Network (CDN)** copies **reusable bytes** onto distributed caches: JavaScript bundles, CSS, images, fonts, public PDFs. When a traveler requests `madrid.jpg`, a nearby cache can return the object **without executing your booking TypeScript**. The origin may be contacted on a cache miss; after that, the bytes are just bytes.

That is **CDN caching**: delivering reusable resources from distributed infrastructure.

**Edge execution** is different. It **runs application logic** in a distributed host: a function that reads a `Request`, decides, and returns a `Response`. The function is not a JPEG. It may read query strings, choose a locale, or reject a malformed airport code. It still is not “the whole backend moved to every city.”

The two capabilities often coexist in one vendor’s network. They are not identical, and **not every CDN node executes arbitrary application code**. Many cache layers would refuse to `eval` your Route Handler even if you asked.

Airline split of responsibilities:

- The destination photograph is a **CDN** object. Caching it is safe because the bytes are public and change slowly.
- A lightweight check that `destination` is `LIM`, `LHR`, or `MAD` is **candidate distributed logic**. It needs a small CPU budget and no database.
- Creating a paid booking is **origin** work: a consistent inventory store, a payment SDK that may require Node.js, audit logs, and authorization.

Putting all three into one slogan—“run the app at the edge”—hides why the photograph can be cached, why the validator *might* run in a PoP, and why the booking POST usually should not.

---

## 4. What Is an Edge Runtime?

An **Edge Runtime** is a **server-side** JavaScript execution environment that deliberately exposes a **restricted** set of capabilities. The restriction is the point. Platforms that place thousands of small functions on shared machines need to bound **resource consumption**, keep **initialization** cheap, **isolate** tenants from one another, limit which **dependencies** can load native code, and keep the API surface **portable** across many small hosts.

A general-purpose Node.js process can open files, spawn children, load `.node` addons, and sit on a connection pool for hours. That flexibility is expensive to start, harder to multi-tenant at extreme density, and tied to an operating-system process model. A restricted host typically offers Web Standard `Request`, `Response`, `fetch`, streams, and Web Crypto, and omits POSIX files, `require()`, and `eval`. It still executes JavaScript. It is **not** the passenger’s browser. There is no `document`, no DOM, no `window` layout. Confusing “edge” with Client Components is the same category error as confusing Node.js with Chrome.

Why can the environment run JavaScript and still feel smaller than Node.js? Because **language** and **host APIs** are different layers (the first runtimes lesson). V8, or another engine, evaluates functions and objects. The **host** decides whether `readFile` exists. Fewer host APIs does not mean “not a server.” It means your import graph must stay inside what that host implements, and your architecture must not assume a local disk or a long-lived process.

Infrastructure constraints complete the picture. CPU time, memory, body size, and wall-clock limits are often stricter than on a regional Node.js service. Those limits are **platform** contracts, not JavaScript syntax. A function that is “only a few lines” can still exceed them if a dependency graph is huge or a loop is hot.

---

## 5. Edge Runtime in Next.js

Historically, Next.js offered a second **server** runtime besides Node.js. The Edge Runtime was documented as a Web Standard–oriented subset used for some route segments and, in older docs, for Middleware. You opted a **route segment** into it with a **literal** export in a file the App Router already treats as a route:

```ts
// Historical (deprecated in Next.js 16). Do not add this to new routes.
export const runtime = "edge";
```

Supported locations were files Next.js already understands as segments: `page.tsx` / `page.ts`, `layout.tsx` / `layout.ts`, and `route.ts` (Route Handlers), including Pages Router API routes in the deprecation note. Next.js **statically** reads that export from the route module as **route-segment configuration**. Putting the same line in `lib/utils.ts` or inside a helper imported by a page does **not** configure a route. Individual React components cannot pick a private isolate.

**Current status, Next.js 16 (including 16.3.3 in this repo):** the official [`runtime` segment option](https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config/runtime) lists `'nodejs'` as the default and `'edge'` as **deprecated**. The message [Edge Runtime Deprecated](https://nextjs.org/docs/messages/edge-runtime-deprecated) tells you to **remove** the `runtime` export. Node.js is the default, so no replacement line is required.

Deprecation is **not** removal. This lesson does not invent a version or date when the flag stops compiling. On versions that still accept it, you may see a warning. **Do not** use the historical export on new work. When you maintain an older application, recognize the line, understand the API subset it selected, and plan a migration to Node.js.

There is a documentation tension you should expect. The [Edge Runtime API reference](https://nextjs.org/docs/app/api-reference/edge) still introduces Edge as a limited API set “used in Proxy.” The [Proxy file convention](https://nextjs.org/docs/app/api-reference/file-conventions/proxy) for Next.js 16 states that **Proxy defaults to Node.js**, that the `runtime` option **is not available** in Proxy files, and that setting it **throws**. Trust the Proxy page for `proxy.ts` behavior on this version. Treat the Edge reference as the **API subset** and as **historical** Middleware/Edge language, not as a recommendation to configure Proxy as Edge.

Cache Components, if enabled, uses the default Node.js Runtime and **does not support** the `runtime` route-segment config at all—including `runtime = "nodejs"`. This study tree leaves Cache Components **off**, so the historical syntax can be discussed. It is still not recommended for new routes.

---

## 6. Execution Isolation and Sandboxing

Shared infrastructure runs many customers’ functions. Without **isolation**, one workload could read another’s memory, block a neighbor’s CPU, or escape into the host. Isolation is the separation that makes multi-tenancy thinkable. A **sandbox** is a restricted context that tries to make escape difficult. Neither word means “secure application.” They mean “this host attempts to contain this code.”

Several mechanisms exist, and they are not interchangeable.

**Process isolation** gives each workload an operating-system process: separate address space, usually separate credentials. Starting a process is heavier than entering an already-warm function.

**Virtual machines** virtualize hardware. The guest has its own kernel. Isolation is strong; boot cost is high relative to a function invocation.

**Containers** share a kernel and separate userspace. They start faster than many VMs and still look like processes from the application’s point of view.

A **JavaScript isolate** is an isolated execution *context* inside an engine: its own heap, globals, and set of reachable objects. **V8 isolates** are the mechanism **Cloudflare Workers** document for their edge network. In that model, a single runtime process can host many isolates, switching between them, with each isolate’s JavaScript memory kept separate. Cloudflare’s documentation states that this avoids paying a full process or container start per function and that isolates are **not** necessarily long-lived; global mutable state is a poor database. That description is **Cloudflare-specific**.

Do not claim that every edge platform uses V8 isolates. Other vendors use containers, Firecracker-style microVMs, or different isolate schedulers. Do not claim that all isolates always share one process. Do not claim that isolate-based execution eliminates Spectre-class CPU issues or replaces **application** authentication and authorization. A sandbox is a host boundary. Who may book flight `AE1001` is still your code’s problem.

---

## 7. Understanding the Execution Model

A request processed in an edge-style environment, conceptually:

1. **The user sends an HTTP request.** A browser in Lima calls `GET /api/destinations?destination=LIM`.
2. **Deployment infrastructure receives it.** DNS, anycast, TLS, and a load-balancing layer belong to the platform, not to your TypeScript file.
3. **The infrastructure selects an execution location.** Selection may prefer a nearby PoP, a warm instance, or a region with spare capacity. “Nearby” is a hope until you measure.
4. **An execution instance handles the request.** That instance may already exist (**warm**) or may be created now (**cold**). Do **not** assume every request creates a new isolate or process.
5. **Application logic validates incoming information.** Query strings, headers, and bodies are untrusted. Types on the function parameter do not validate them.
6. **External resources are accessed if necessary.** `fetch` to an origin, a database driver (if the host even has one), or nothing at all for a pure in-memory table.
7. **The application generates a response.** Status, headers, body—often as a Web `Response`.
8. **The response is returned to the user.** More network. Buffers on the path may delay what you intended to stream.

**Instance reuse is possible and not guaranteed.** A module-level `const cache = new Map()` might survive two requests on the same instance and vanish on the third when the platform evicts that instance. Treat global mutable state as a hint, never as shared application storage. That rule is the same family of advice as serverless Node.js; the host is smaller, the contract is not warmer.

This lesson does not replay the Node.js Event Loop chapter. Restricted hosts still serialize JavaScript on a thread of some kind. `await` still yields. A tight CPU loop still delays other work on that instance. The APIs around the loop differ.

---

## 8. Web Standard APIs

**Web Standard APIs** are interfaces specified for the web platform and implemented in browsers, in **modern Node.js**, and in many restricted edge hosts. They are **not** exclusive to Next.js Edge Runtime. Writing against them improves **portability**: the same validation function can run under `tsx` on Windows, under Node.js in a Next.js Route Handler, and under a worker host that implements the same types. Portability is not a certificate. You still verify the **actual** execution environment, because a type-checker can see `Request` while a particular isolate build is missing a method you called.

Important APIs, each with a realistic flight-information use:

**`Request`** represents an incoming HTTP call: URL, method, headers, and body. It is the object a Route Handler receives. It is not Node’s `IncomingMessage`. Your handler should treat it as untrusted input.

**`URL`** parses that address into origin, pathname, and search string so you do not split `?` by hand. `new URL(request.url)` is the usual first line of a lookup endpoint.

**`URLSearchParams`** (via `url.searchParams`) reads `destination=LIM`. Missing keys are `null`. Empty strings are your problem to reject.

**`Headers`** is the header map on requests and responses. Set `Cache-Control: no-store` on study endpoints so browsers and CDNs do not cache educational mistakes.

**`Response`** is status, headers, and body. `Response.json` serializes a value and sets a JSON content type. You still choose the status code.

**`fetch()`** performs outbound HTTP with the same Request/Response model. The examples in this folder do **not** call external networks; in production, `fetch` from a PoP to an origin is often the hidden cost that undoes geographic cleverness.

**`AbortController`** lets you cancel `fetch` or a stream consumer when a deadline passes or the client disconnects.

**`TextEncoder` / `TextDecoder`** convert between JavaScript strings (UTF-16 internally) and UTF-8 bytes. Crypto and streams want bytes.

**`ReadableStream`, `WritableStream`, `TransformStream`** move **chunks**—pieces of a larger payload—without buffering everything in one string.

**`crypto`** is Web Crypto: `randomUUID`, `getRandomValues`, and `subtle`.

A lightweight destination endpoint can parse `destination`, look up `LIM` / `LHR` / `MAD` in memory, and return 200, 400, or 404 using only those types. Node.js 22 can run that function today. A restricted edge host that implements the same types can too. Next.js still needs a `route.ts` to **register** it as a Route Handler. A utility module is not a route.

---

## 9. Web Crypto API

The Node.js lesson hashed public identifiers with `node:crypto` (`createHash("sha256")`, `randomUUID`). Portable server code uses **`globalThis.crypto`**, the Web Crypto object Node.js 22 also implements. You need identifiers and integrity checks in handlers that must not import `node:*` if they are ever to run on a restricted host—or simply if you want one implementation on Node.js and workers.

- **`crypto.randomUUID()`** produces a version-4 UUID. Use it as a **correlation id** on responses, not as a login session design.
- **`crypto.getRandomValues()`** fills a typed array with unpredictable bytes.
- **`crypto.subtle`** (`SubtleCrypto`) is the asynchronous suite for digest, sign, verify, encrypt, and decrypt.

**Hashing with SHA-256**, in execution order:

1. Start from a public string, for example `"AE1001 LIM MAD"`.
2. `new TextEncoder().encode(content)` yields a `Uint8Array` of UTF-8 bytes. Crypto APIs operate on bytes, not on UTF-16 string code units.
3. `await crypto.subtle.digest("SHA-256", bytes)` submits those bytes to SubtleCrypto. The call returns a **Promise** because the Web Crypto specification models this work as asynchronous.
4. The fulfilled value is an **`ArrayBuffer`**: a raw, fixed-length binary buffer with no element type of its own.
5. Wrap it in a **`Uint8Array`** to index each byte `0–255`, then format each byte as two hexadecimal characters so logs and tests can compare digests as strings.

`createHash("sha256")` in Node.js and `subtle.digest("SHA-256", bytes)` on the **same UTF-8 bytes** produce the **same** digest. Different APIs, one algorithm.

Hashing is **not** encryption. Encryption is reversible with a key. A digest is one-way (for practical purposes) and has no key in this usage. **Raw SHA-256 is inappropriate for passwords.** Password storage needs a slow, salted key-derivation function. This lesson does not implement authentication or custom protocols.

---

## 10. Web Streams API

Applications do not always need every byte of a response before the first byte can leave the process. A status page can emit “Flight information received.” while availability is still being *simulated*. The **Web Streams API** models that pipeline.

A **chunk** is one piece of the sequence: here, a `Uint8Array` of UTF-8 text plus a newline.

- A **ReadableStream** **produces** chunks (or exposes them from an underlying source).
- A **WritableStream** **consumes** chunks (a file, a socket, a hash).
- A **TransformStream** sits between: each chunk in, zero or more chunks out.

The **producer** is your `pull` or `start` callback. The **consumer** is a `reader.read()` loop or the HTTP client. The **controller** is how the producer talks to the stream: **`enqueue`** adds a chunk, **`close`** signals that no further chunks will arrive, **`error`** fails the stream. **`cancel`** is the consumer telling the producer to stop; you must clear timers and refuse to enqueue after cancel.

**Backpressure** exists because a fast producer can outrun a slow consumer. Without it, chunks pile up in memory. A **pull-based** ReadableStream produces the next chunk when the consumer is ready, which is a simple form of backpressure: no pull, no enqueue.

`createFlightStatusStream` encodes three fictional lines, waits a short timer between them so you can *see* progression, closes after the last line, and clears the pending timer on cancel. Streaming does **not** reduce the sum of those delays. If each pause is 20 ms, three lines still cost about 60 ms of pauses plus encode time. HTTP intermediaries may buffer anyway, so a local `getReader()` loop demonstrates **stream mechanics**, not geographic delivery.

HTTP streaming is related to, not identical to, React **Suspense** streaming of UI. Suspense is a React rendering protocol. `ReadableStream` on a `Response.body` is an HTTP body protocol. Next.js can use both; they are not synonyms.

---

## 11. Edge Runtime Restrictions

Restrictions matter because a function that type-checks in a Node.js project can still fail on a restricted host at **runtime**. Next.js documents that its Edge Runtime:

- Does not support native Node.js APIs (no general `node:fs` reads or writes).
- Allows `node_modules` only when they are ES modules and do not use native Node.js APIs.
- Does not allow calling `require` directly; use ES modules.
- Disables `eval`, `new Function(evalString)`, and dynamic `WebAssembly.compile` / `WebAssembly.instantiate`.

Do **not** claim that every form of WebAssembly is unsupported. The documented ban is on those **dynamic compile/instantiate** paths. Other Wasm usage may exist depending on the host; verify rather than assume a total ban.

Some **polyfills** exist. Next.js lists `AsyncLocalStorage` as a Next.js-specific polyfill on Edge. A polyfill is not “full Node.js.” `process.env` being readable is not `child_process.spawn`.

TypeScript accepting a program means the **compiler’s** types describe the APIs you imported. The **target runtime** may not implement them. Keep incompatible patterns in comments; this lesson does not ship broken executable files.

```ts
// Incompatible with Next.js Edge Runtime (documentation only):
// import { readFile } from "node:fs/promises";
// const n = eval("1 + 1");
// const fn = new Function("return 1");
// await WebAssembly.compile(wasmBytes);
```

---

## 12. Dependencies and Transitive Compatibility

Package compatibility is a **graph** problem, not an import-line problem.

```text
Application logic (your handler)
        |
        v
Third-party SDK (booking or analytics)
        |
        v
Internal dependency (helper published by the SDK author)
        |
        v
Node.js-specific module (node:fs, a native .node addon, eval)
```

You never wrote `node:fs`. The restricted runtime still evaluates the **whole** graph when the SDK is imported. ESM `import` syntax does not repair a native binary. Package `"exports"` conditions (`edge-light`, `worker`, `browser`, `node`) may point at different implementations—or may all point at the Node.js one.

A sequential review, without a detector in this repo:

1. List the **runtime capabilities** the operation needs (files? native crypto? `fetch` only?).
2. Inspect **direct** dependencies.
3. Inspect **transitive** dependencies that those packages pull in.
4. Read package READMEs and `engines` / export maps.
5. Read **framework diagnostics** (`next build` warnings).
6. Test the **actual** target environment.

ESM alone never guaranteed Edge Runtime compatibility. A pure ESM package that calls `eval` or `fs` still fails. The examples in this folder avoid third-party SDKs for that reason.

---

## 13. Environment Variables and Security

Server environments receive configuration from the platform: connection strings, feature flags, public site URL. Next.js documents that **`process.env`** is available in Edge Runtime during `next dev` and `next build`. That is **not** the rest of `node:process`. You cannot infer `process.exit`, `process.cwd`, or child processes from the existence of `process.env`.

Which variables and secrets a **deployed** instance actually sees depends on the host’s secret manager and on Next.js inlining rules for `NEXT_PUBLIC_*`. This lesson creates **no** `.env` files and prints **no** credentials.

Runtime isolation is **not** application security:

- **Authentication** still establishes who the caller is.
- **Authorization** still decides whether that caller may mutate booking `AE1001`.
- **Request validation** still rejects `passengers=12abc`.
- **Sensitive response data** still must not leak into public JSON.
- **Logging** must not print cookies, `Authorization`, or the entire env object.

Placing logic at a PoP does **not** protect the origin. If the nearby function forwards a request to Virginia, Virginia must still enforce identity and permissions. Otherwise you have a geographically distributed bypass.

---

## 14. Framework Compatibility and Deprecation

Historical Next.js Edge Runtime **does not support Incremental Static Regeneration (ISR)**. The traditional `revalidate` segment option is the wrong tool on that runtime. Streaming of HTTP bodies **can** work on both Node.js and Edge, **depending on the deployment adapter**. Do not assume a stream you see with `tsx` will flush identically on every host.

**Cache Components** in current Next.js 16 documentation uses the default Node.js Runtime. When that feature is enabled, you **remove** `runtime` exports, including `runtime = "nodejs"`. The segment config is unsupported in that mode.

**Proxy versus Middleware.** Next.js 16 renames and repositions Middleware as **`proxy.ts`**. Proxy **defaults to Node.js**. The `runtime` option is **not supported** inside Proxy files; setting it **throws**. Do **not** configure Proxy with `runtime = "edge"`. Historical Middleware on earlier versions could run on Edge; blog posts from that era are not instructions for 16.3.3. Always verify documentation against the version you maintain.

This lesson does not modify existing Proxy, caching, or runtime lessons. It only records the constraints you need when you read those files later.

---

## 15. Migrating from Edge Runtime to Node.js

Official guidance for Next.js 16 is mechanical and architectural.

Historical declaration (deprecated):

```ts
export const runtime = "edge";
```

**Remove** that line. With no other override, the route uses the default **Node.js** Runtime. You do not replace it with `runtime = "nodejs"` unless you have a specific reason and Cache Components is off; even then, the default is already Node.js.

Portable application logic written against `Request`, `Response`, `fetch`, Web Crypto, and Web Streams can often continue **unchanged** because **Node.js 22 implements those APIs**. That is the point of the examples in this folder: they are already valid Node.js.

You must still verify, because removing a flag is not a platform migration:

- **Deployment behavior** and **execution regions** may change; PoP placement is not preserved by deleting a line.
- **Environment configuration** and secret injection may differ between hosts.
- **Dependencies** that were edge-safe remain Node-safe more often than the reverse; still check native addons.
- **Caching** and **streaming** follow the Node.js adapter now.
- **Resource limits** (CPU, memory, duration) are the Node.js function’s limits, not the old isolate’s.
- **Performance** can improve or degrade; measure.

This repository is **not** being migrated. No route is being rewritten. The section exists so you can maintain applications that still contain the historical export.

---

## 16. Cold Starts and Instance Reuse

**Initialization** is the work required before a handler can run: load application code, prepare the host, evaluate module top-level, load dependencies, and optionally open connections.

A **cold start** is the first request on a **new** execution instance. A **warm** instance already paid that cost and may handle the next request with only handler CPU and I/O.

Different infrastructure pays different initialization bills. Starting a new containerized Node.js process includes process boot and module evaluation. **Cloudflare Workers** document that V8 isolates start much faster than a new Node process on a VM or container **in their system**. That is a **vendor** claim about **their** isolates, not a millisecond ranking for Next.js Edge Runtime on every host, and not “zero cold starts.” Isolates still load your script. Huge dependency graphs and heavy top-level work still cost time.

Keep initialization small: avoid giant static imports on a tiny validator, avoid connecting to a database at module load if the handler never uses it, and do not treat a warm instance as a guaranteed singleton.

---

## 17. Geographic Distribution and Latency

End-to-end latency is a **sum**, not a single hop:

- User-to-runtime communication
- Runtime initialization (cold or warm)
- Application processing
- Runtime-to-database communication
- Other external service requests
- Response transfer back to the user

**Architecture A (illustrative numbers, not a benchmark).** User in Lima. Application runtime and database in the same US region. Hypothetical user↔runtime round trip **80 ms**, CPU **10 ms**, one local database round trip **5 ms**. Rough total: **95 ms** plus response transfer already folded into the 80 ms if we treat it as one RTT. These figures are **classroom fiction**.

**Architecture B (illustrative).** User in Lima. Runtime in a nearby location, hypothetical user↔runtime **15 ms**. Database still in the US, hypothetical runtime↔database **80 ms** RTT. CPU still **10 ms**. One database query: 15 + 10 + 80 = **105 ms**. Two sequential database queries: 15 + 10 + 80 + 80 = **185 ms**.

```text
Architecture A (illustrative RTTs)

Lima user ----80 ms----> US runtime + US database
Lima user <---80 ms----- (response on same path)
```

```text
Architecture B (illustrative RTTs)

Lima user ----15 ms----> nearby runtime ----80 ms----> US database
                         nearby runtime <---80 ms----  (per query)
Lima user <---15 ms----- nearby runtime
```

Architecture B **did** reduce user-to-runtime latency. Repeated database queries **increased** the total because each query paid the long RTT that Architecture A paid only to the nearby DB. The lesson is not “never use a nearby runtime.” The lesson is that **data location** can dominate **execution location**.

Limitations of the arithmetic: real routes are not symmetric, TLS and DNS are omitted, cold start is omitted, parallelism of queries is omitted, and no packet was actually measured. Do not quote 95 ms or 185 ms as production results.

---

## 18. State and Distributed Data

Distributed execution adds design constraints that a single Node.js process on one machine hides.

**Stateless request processing** derives the response from the request plus **external** stores. Two instances given the same URL should agree, aside from deliberate time-based data.

**In-memory execution state** is whatever you hang on module globals or closures. It dies with the instance. Another instance does not share it. The platform may discard the instance at any time.

**Persistent external state** lives in databases, key-value stores, or object storage that outlive any one isolate or process.

Instances of your handler **do not share a heap**. If Lima and Madrid both increment `let hits = 0` in module scope, you have two counters, or twenty, or zero after eviction. When application state must persist, it belongs in an **external** system.

At a high level, those systems include **centralized databases** (one region, strong locality, long RTT from far users), **distributed databases** (multiple regions, harder consistency), **key-value stores** (simple get/put, often used as caches or session blobs), and **replication** (copying data so reads can be nearer). **Eventual consistency** means replicas are allowed to lag: a read in Lima might not yet see a write that just happened in Madrid. That is a product decision (stale “seats left” banners versus double-booking). This lesson does not teach consensus algorithms and does not implement a store.

The relationship that matters for architecture: **put compute near data** when the operation is chatty with storage; **put compute near users** when the operation is chatty with the browser and independent of storage. Mixing those without noticing is how Architecture B becomes slower than A.

---

## 19. Appropriate Architectural Use Cases

A fictional airline, with a careful split between **general Edge Computing** and the **deprecated Next.js Edge Runtime flag**. For **new** Next.js 16 applications, implement the following on the **default Node.js Runtime**. If you later need geographic distribution, treat it as a **hosting** decision (CDN, regional Node.js, a worker product), not as `runtime = "edge"`.

**Public request validation.** Requires parsing a `Request` and returning 400 or continuing. Web Standard APIs suffice. Distributed execution *can* help if invalid traffic should die before the origin. Risk: validators that call the origin on every request gain nothing. Reasonable approach: portable function on Node.js; optionally a platform-level WAF or worker later.

**Locale-based content selection.** Requires reading a header or cookie and choosing a string table. No database. Distributed execution can help. Risk: cookies may be sensitive; do not log them. Reasonable: Node.js handler or CDN configuration for static locale files.

**Lightweight HTTP response generation.** In-memory destination JSON. Same as section 8. Distributed execution can help. Risk: treating this as a reason to move bookings. Reasonable: Node.js Route Handler; CDN cache if the JSON is public and stable.

**Public configuration delivery.** Feature flags that are already public. Distributed execution or CDN. Risk: leaking non-public flags. Reasonable: static JSON on a CDN.

**Cryptographic verification with compatible APIs.** HMAC or digest via Web Crypto. Can run anywhere `subtle` exists. Risk: inventing auth protocols; using SHA-256 for passwords. Reasonable: portable Web Crypto on Node.js 22.

**Streaming lightweight public information.** Status lines via `ReadableStream`. Distributed execution does not automatically flush bytes sooner through every proxy. Reasonable: Node.js; measure.

**Database-intensive booking operations.** Need a consistent store, transactions, Node drivers. Distributed JS next to the user plus a far DB is Architecture B. Reasonable: Node.js near the database.

**Payment integrations requiring Node.js SDKs.** Native or Node-only packages. Restricted runtimes fail the graph. Reasonable: Node.js at the origin, never a deprecated Edge flag.

**CPU-intensive operational reports.** Occupies the JavaScript thread. Tiny isolates and busy booking processes both suffer. Reasonable: a separate Node.js job, not a user-facing edge function.

In every row, “could an edge *platform* help?” is a different question from “should I set `runtime = "edge"` in Next.js 16?” The answer to the second is **no** for new work.

---

## 20. Edge Runtime vs Node.js Runtime

Neither execution model is universally faster. Node.js can be deployed in multiple regions. Web Standard APIs improve portability **without** requiring an edge runtime. Next.js 16’s **recommendation is Node.js**.

The following table **complements** the paragraphs above; it does not replace them. It compares the **default Next.js 16 Node.js Runtime** with the **historical Next.js Edge Runtime** (the restricted API subset and the deprecated route flag), not with “all Edge Computing.”

| Topic | Node.js Runtime (Next.js 16 default) | Historical Next.js Edge Runtime |
| --- | --- | --- |
| Execution environment | General-purpose Node.js process (long-lived or serverless as the host chooses). | Restricted server-side JS host (isolate/worker-style APIs). |
| Available APIs | Node.js built-ins plus Web Standards in Node 22. | Documented Web Standard subset; not general `node:fs`. |
| Dependency compatibility | Broadest npm surface; still not universal. | ESM packages that avoid native Node APIs. |
| File system | `node:fs` exists; the platform may still give you an ephemeral disk. | No general local filesystem. |
| Cryptography | `node:crypto` and Web Crypto. | Web Crypto (`crypto.subtle`, `randomUUID`). |
| Streaming | Web Streams and Node streams, adapter-dependent HTTP flush. | Web Streams; adapter-dependent HTTP flush. |
| Initialization | Process/container boot plus module graph; warm reuse possible. | Often cheaper isolate start on some vendors; not zero; reuse not guaranteed. |
| CPU and memory | Larger typical limits; still finite. | Often tighter platform limits. |
| Geographic deployment | Wherever you deploy Node.js, including multiple regions. | Not guaranteed by `runtime = "edge"`; platform-defined. |
| Persistent state | Still per-instance memory; use external stores. | Same rule, usually stricter eviction. |
| Next.js features | ISR (traditional model), Cache Components requires this runtime. | No ISR; `runtime` export rejected when Cache Components is on. |
| Current recommendation | **Use this.** Default. Proxy is Node.js. | **Deprecated** route option; do not add to new apps. |

Interpretation: choose Node.js for new App Router work. Write handlers against Web Standard APIs so they remain portable if a *platform* later runs them elsewhere. Do not expect the deprecated flag to purchase geography, ISR, or speed. Do not describe Edge as “Node.js but closer”; it is a **smaller host** whose location is a **separate** purchase.

---

## 21. Architectural Decision Framework

Work the questions in order. Skipping to “put it at the edge” is how Architecture B ships by accident.

**Step 1 — Identify the operation.** Validation, booking, report, image, stream.

**Step 2 — Identify required runtime APIs.** `Request` only? `node:fs`? A native payment addon?

**Step 3 — Review direct and transitive dependencies.** The helper that imports `fs` counts.

**Step 4 — Review framework compatibility.** ISR? Cache Components? `proxy.ts`? Next.js 16 deprecation?

**Step 5 — Identify persistent data and external services.** Where is the database? How many round trips?

**Step 6 — Review deployment infrastructure.** Regions, CDNs, worker products, limits.

**Step 7 — Evaluate latency and initialization.** Sum the path. Include cold start if the workload is spiky.

**Step 8 — Measure actual behavior.** Hypothetical 80 ms is not a dashboard.

**Step 9 — Consider maintenance and framework support.** Deprecated flags are a future tax.

For **new Next.js applications**, Node.js is the recommended default. For **existing** applications, historical Edge routes still need to be understood so you can remove `runtime = "edge"` without breaking a handler that accidentally relied on isolate quirks. For **distributed architectures**, CDNs, multi-region Node.js, and non-Next workers remain valid **independently** of Next.js Edge Runtime. Those are platform choices. They are not this deprecated export.

---

## 22. Common Mistakes and Misconceptions

**1. Edge Runtime is the user’s browser.**  
Incorrect because Edge Runtime is a **server** host. Client Components still download and hydrate in the tab. The practical implication is that `runtime = "edge"` never replaced `"use client"` and never gave you `document`.

**2. Every edge platform uses V8 isolates.**  
Incorrect because isolates are one sandbox model. **Cloudflare Workers** document V8 isolates; other vendors may use containers or microVMs. The implication is that start-time stories from one vendor do not transfer.

**3. Edge execution always occurs near the user.**  
Incorrect because platforms route on capacity and configuration, not only on kilometers. The implication is that you measure region, or you do not claim it.

**4. Edge Runtime is always faster than Node.js.**  
Incorrect because speed is the whole path plus init plus CPU. A tiny Node.js function next to the database can beat a far-away isolate that queries that database twice. The implication is: no universal ranking.

**5. Edge Computing and CDN caching are identical.**  
Incorrect because caches serve stored bytes; execution runs your function. The implication is that `madrid.jpg` hitting a cache does not prove your validator ran in that city.

**6. Edge environments never have cold starts.**  
Incorrect because new instances still load code. Some isolate models start faster than a new VM; that is not zero. The implication is: keep the import graph honest.

**7. ESM packages are automatically compatible.**  
Incorrect because ESM is a module format, not an API subset. An ESM package that calls `eval` or `node:fs` still fails. The implication is: inspect the graph.

**8. Web Standard APIs are exclusive to Edge Runtime.**  
Incorrect because Node.js 22 implements `fetch`, `Request`, `crypto.subtle`, and streams. The implication is: you can write portable handlers and run them on Node.js without the deprecated flag.

**9. TypeScript compilation guarantees compatibility.**  
Incorrect because `tsc` checks types, not hosts. `@types/node` will happily type `readFile` in a file you never run on Edge. The implication is: `next build` and the real host still have veto power.

**10. Edge Runtime supports every Next.js feature.**  
Incorrect because ISR is unsupported, Cache Components is incompatible with the `runtime` export, and Proxy on 16 is Node.js. The implication is: feature matrix before runtime nostalgia.

**11. Runtime isolation replaces authorization.**  
Incorrect because sandboxes contain tenants, not passengers. The implication is: the origin still authenticates and authorizes.

**12. Global memory provides reliable shared state.**  
Incorrect because instances do not share heaps and may be evicted. The implication is: external stores for anything that must survive.

**13. Edge Runtime deprecation means Edge Computing is obsolete.**  
Incorrect because Next.js deprecated a **route-segment switch**, not CDNs, not regional compute, not worker platforms. The implication is: keep the four-way distinction from the introduction.

**14. Selecting a runtime automatically determines geographic deployment.**  
Incorrect because runtime selects **APIs**; the platform selects **machines**. The implication is: deleting or adding `runtime = "edge"` does not pin a function to Lima.

```ts
// Incorrect for new Next.js 16 routes (deprecated; documentation only):
// export const runtime = "edge";
```

---

## 23. Consolidation and Key Takeaways

Edge Computing places **some** work in distributed locations so a traveler in Lima is not forced to pay a US round trip for a three-letter code check. A CDN may cache the photograph of Lima without running that check. An **Edge Runtime** is a **restricted server-side** JavaScript host designed for dense, portable functions—not a browser, not a database, not a guarantee of geography. Next.js historically selected that host with `export const runtime = "edge"`. In Next.js 16, including **16.3.3** in this repository, that selection is **deprecated**. Node.js is the default and the migration target. Isolation (processes, containers, V8 isolates on **some** platforms) is a host boundary, not an authorization system. Web Standard APIs let you write handlers that run on Node.js 22 today and remain conceptually portable. Compatibility is the import graph plus the host. Latency is the **entire** request path, especially the path to **data**. Deployment infrastructure, not a TypeScript export, decides where code runs.

Takeaways:

1. Edge Computing is infrastructure and geography; Next.js Edge Runtime is a specific, now-deprecated route option.
2. CDN caches reusable bytes; edge execution runs handlers; they may share a vendor and still differ.
3. An Edge Runtime is a restricted **server** JS host; `document` is not part of the bargain.
4. `export const runtime = "edge"` was route-segment configuration; a utility file cannot opt the app in; Next.js 16 says remove it.
5. V8 isolates, as Cloudflare Workers describe them, are one sandbox model—not a universal law and not a substitute for application security.
6. Web Standard `Request` / `Response` / `fetch` / Web Crypto / Streams are implemented by Node.js 22; they are not an Edge exclusive.
7. `subtle.digest("SHA-256")` matches Node `createHash` on the same bytes; hashing is not encryption; raw SHA-256 is not for passwords.
8. Streams deliver chunks under backpressure; they do not shrink total work; cancel must clear timers; HTTP streaming is not Suspense.
9. Transitive `node:*` imports and native addons break restricted hosts even when your file looks portable; ESM is not a waiver.
10. `proxy.ts` on Next.js 16 is Node.js and cannot export `runtime`; Cache Components rejects the `runtime` segment config; ISR is not an Edge feature.
11. Removing `runtime = "edge"` does not preserve PoP placement; Node.js can still be deployed in many regions.
12. Hypothetical RTTs teach arithmetic; production latency, cold starts, and region must be measured where the application actually runs.

The examples that follow demonstrate portable logic. Run them with the repository’s existing `tsx` workflow on Node.js. Do not add the deprecated export to new routes.

## References

- [Next.js Edge Runtime](https://nextjs.org/docs/app/api-reference/edge)
- [`runtime` segment option](https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config/runtime)
- [Edge Runtime deprecated](https://nextjs.org/docs/messages/edge-runtime-deprecated)
- [Proxy](https://nextjs.org/docs/app/api-reference/file-conventions/proxy)
- [Upgrading to version 16](https://nextjs.org/docs/app/guides/upgrading/version-16)
- [Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers)
- [MDN Web APIs](https://developer.mozilla.org/en-US/docs/Web/API)
- [MDN Web Crypto](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API)
- [SubtleCrypto.digest](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/digest)
- [Streams API](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API)
- [ReadableStream](https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream)
- [TextEncoder](https://developer.mozilla.org/en-US/docs/Web/API/TextEncoder)
- [How Cloudflare Workers work](https://developers.cloudflare.com/workers/reference/how-workers-works/) (Cloudflare-specific isolates)
- [Node.js 22 Web Crypto](https://nodejs.org/docs/latest-v22.x/api/webcrypto.html)
