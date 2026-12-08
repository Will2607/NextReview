# Node.js Runtime in Next.js

The previous lesson established that a **runtime** is a JavaScript engine plus host APIs plus the process that actually runs. This lesson studies **Node.js**, the default Next.js 16 **server** runtime: the environment that executes Server Components, Route Handlers, Server Actions, and the work that produces HTML and the RSC Payload. Cache Components stay disabled so `export const runtime = "nodejs"` remains a valid, usually optional, route-segment declaration. This page does not develop Edge Runtime.

## 1. Introduction to Node.js

A browser runtime exists so JavaScript can manipulate a document. Server applications have a different job. They must accept HTTP, talk to databases, read configuration, hash or identify records, and call other services. The ECMAScript language does not define those operations. **Node.js** exists to run JavaScript **outside a browser**, with host APIs for processes, files, sockets, and crypto, built around the **V8** engine.

Next.js uses Node.js as the default server runtime because that is where the widest set of those APIs, npm packages, and framework features (including ISR in the traditional model) is available. When a Server Component `await`s catalog data, when a Route Handler parses a `Request`, when a Server Action mutates and revalidates, and when Next.js prerenders or renders on demand, the JavaScript of that work is evaluated by V8 inside a Node.js process—unless a deprecated Edge override is still present. Choosing Node.js does not, by itself, choose static versus dynamic rendering. It chooses **which host APIs that server work may assume**.

## 2. Internal Architecture of Node.js

Execution is a cooperation of several parts, not a single black box.

**V8** compiles JavaScript and manages the JavaScript heap (allocation and garbage collection). It does not open files or sockets.

**Node.js APIs** are the JavaScript-facing modules (`node:fs`, `node:crypto`, `node:http`, and the Web Standard globals Node implements). Application code calls these APIs.

**Native bindings** connect those JavaScript APIs to C/C++ implementations. When your file calls `readFile`, JavaScript does not implement POSIX `read`; a binding forwards the request.

**Libuv** is the library Node.js uses for the **Event Loop**, asynchronous I/O, and a **Worker Pool** of extra threads. It talks to the **operating system** for sockets, files, memory, and threads.

The operating system owns the real resources: NIC, disk, page cache, kernel threads. Node.js asks; the kernel performs or notifies.

Not every asynchronous operation uses the Worker Pool. **Network I/O** commonly uses kernel mechanisms such as epoll, kqueue, or IOCP: the Event Loop registers interest and continues. **File system** APIs (except watchers and explicit `*Sync` methods), some **DNS** lookups (`dns.lookup`), **zlib** compression, and several **crypto** primitives (for example `pbkdf2`, `scrypt`, `randomBytes`) are submitted to Libuv’s Worker Pool because the kernel does not offer a uniformly non-blocking version, or because the work is CPU-heavy in native code.

```text
Node.js architecture (simplified)

JavaScript (Route Handler, Server Component)
        |
        v
Node.js APIs  (node:fs, fetch, crypto, ...)
        |
        v
Native bindings
        |
        +-- V8 (execute JS, manage JS memory)
        |
        +-- Libuv
                |
                +-- Event Loop (orchestrate JS callbacks)
                |
                +-- Worker Pool (some fs, DNS, crypto, zlib)
                |
                v
        Operating system (sockets, files, threads)
```

Explanation: suppose a handler `await`s `readFile`. JavaScript calls `node:fs/promises`. A binding submits a Libuv work item. A Worker Pool thread performs the read. The Event Loop is free to run other JavaScript. When the worker finishes, a completion is queued. Later the Promise continuation runs on the **main JavaScript thread** and the handler can return a `Response`. The file bytes were not decoded by V8; V8 only resumed your `async` function.

## 3. The JavaScript Execution Model

Before the Event Loop, ordinary JavaScript is a **call stack** of **execution contexts**. When a function is invoked, a context is pushed. When it returns, that context is popped. Work on a given JavaScript thread is **synchronous and sequential** until it returns or hits an `await` that yields.

```ts
function formatFare(unitPrice: number, quantity: number): number {
  return unitPrice * quantity;
}

function describeBooking(quantity: number): string {
  const total = formatFare(120, quantity);
  return `USD ${total}`;
}

function handleClick(): void {
  describeBooking(2);
}
```

Execution order: `handleClick` is invoked and pushed. It calls `describeBooking`, which is pushed. That calls `formatFare`, which is pushed, returns `240`, and is popped. `describeBooking` finishes and is popped. `handleClick` finishes and is popped.

```text
Call stack while formatFare runs

handleClick
  describeBooking
    formatFare   ← currently executing
```

Explanation: only the top frame runs JavaScript. Node.js is **not** an entirely single-threaded process. The **main JavaScript thread** (where this stack lives) is distinct from Libuv’s Worker Pool and from kernel threads. **Worker Threads** (`node:worker_threads`) are a separate way to run **JavaScript** on additional threads; this lesson does not implement them.

## 4. Synchronous and Asynchronous Execution

A booking handler that must ask an external availability service cannot afford to occupy the main JavaScript thread for the whole round trip if many passengers are checking in. A **blocking** wait would mean: no other JavaScript callbacks on that thread run until the HTTP client returns. An **asynchronous** API starts the request, returns control, and lets the Event Loop run other work. When the response arrives, a **callback**, a **Promise** continuation, or the next line after `await` runs.

`async`/`await` is syntax for Promises. It does **not** move arbitrary JavaScript onto another thread. `async function crunchJson(payload: string)` still parses JSON on the main thread. In Next.js, that means a CPU-heavy transformation inside a Server Component or Route Handler can delay other requests on the same Node.js process even if the function is `async`.

## 5. Understanding the Event Loop

The function that called `await readFile(...)` has often **returned** from the engine’s point of view: its stack frame is gone until the Promise settles. Something must remember the continuation and run it later. The **Event Loop** is Libuv’s coordinator: it asks the kernel and the Worker Pool what has finished, and it runs eligible JavaScript callbacks when the call stack is empty.

There is not one universal callback queue. Timer callbacks, I/O callbacks, `setImmediate` callbacks, and close callbacks are associated with **phases**. **Promise** jobs and `queueMicrotask` are **microtasks**, processed relative to JavaScript turns, not as a named libuv phase. `process.nextTick` is yet another queue, also not a phase.

```text
Route Handler and an awaited I/O operation

Call stack: GET handler running
        |
        v
await readFile(...)  →  Libuv / kernel / Worker Pool
        |
        v
Call stack empty; Event Loop may run other JS
        |
        v
I/O completes → Promise becomes fulfilled
        |
        v
Microtask: async function resumes
        |
        v
Response.json(...) returned to Next.js
```

Explanation, in order: (1) The Route Handler begins on the main thread. (2) It starts an asynchronous read. (3) Libuv coordinates the work (Worker Pool for typical `fs` reads). (4) `await` yields. (5) Other callbacks may run. (6) The read completes. (7) The Promise continuation is eligible. (8) JavaScript resumes in the handler. (9) The HTTP response is produced. Timers in this story are not a substitute for real I/O; they only illustrate delay.

## 6. Event Loop Phases

Libuv walks **phases**. Each phase has a queue. The names you will see in Node.js documentation are **timers**, **pending callbacks**, **idle/prepare** (internal), **poll**, **check**, and **close callbacks**. Between iterations Node.js exits if nothing remains to wait for.

**Timers** run callbacks whose **threshold** from `setTimeout` or `setInterval` has elapsed. A delay of `0` or `100` is a minimum, not a wall-clock appointment; a long poll callback can make a timer late.

**Pending callbacks** run some deferred I/O errors (for example certain TCP errors on Unix).

**Poll** waits for and runs most I/O callbacks. If the poll queue is empty and `setImmediate` callbacks exist, poll may end so **check** can run them. If nothing is scheduled, poll may block for incoming connections.

**Check** runs `setImmediate` callbacks, immediately after poll in that iteration.

**Close callbacks** run some `'close'` events (for example a destroyed socket).

Starting with **libuv 1.45.0** (Node.js 20+), timers in each iteration run **after** poll, with a compatibility pass before the loop starts. That change can affect how `setTimeout(0)` and `setImmediate()` interleave. Their order also depends on whether you schedule them inside an I/O callback or at the top level of a script. **Do not treat one observed order as a universal guarantee.**

## 7. Microtasks and `process.nextTick`

A **microtask** is a job intended to run soon after the current JavaScript turn, before the Event Loop moves on to another macrotask such as a timer. `Promise.then`, `queueMicrotask`, and the resumption of an `await` are microtasks in that sense.

`process.nextTick` is **not** an Event Loop phase. Node.js drains nextTick queues (and related microtask work) in its own way between phases and after each JavaScript turn. Exact interleaving of `nextTick`, Promise jobs, `setTimeout`, and `setImmediate` can differ between **CommonJS** and **ES module** evaluation and between Node versions. This lesson does not publish a single global timetable.

What you can rely on for server diagnosis is coarser: **synchronous** code in the current function finishes first; **Promise** continuations scheduled from that turn run before a **timer** scheduled with `setTimeout`; flooding `nextTick` or Promise chains can **starve I/O** because the loop never reaches poll. Keep nextTick for “run this before anything else in the loop,” not as a general queue.

## 8. Blocking vs Non-Blocking I/O

**Blocking**, in Node.js documentation, means additional JavaScript on that process must wait until a **non-JavaScript** operation (typically I/O via a `*Sync` API) finishes, because the Event Loop cannot run other JavaScript meanwhile. CPU-heavy JavaScript is also harmful, but it is usually described as blocking the loop by occupying it, not as `*Sync` I/O.

`readFileSync` holds the main thread until the kernel returns the bytes. `await readFile` from `node:fs/promises` submits work and lets other JavaScript run. The disk still does the same read; asynchrony does not delete the I/O. Synchronous APIs remain reasonable in **startup**, **CLI scripts**, and **build tools** where no concurrent HTTP callbacks share the thread. In a Route Handler they add tail latency for every other in-flight request on that process.

The following table complements that distinction; it is not a benchmark.

| API style | What the main JS thread does | Typical request-path effect |
| --- | --- | --- |
| `readFileSync` | Waits inside the syscall wrapper until the file is fully read. | Other handlers on the same process cannot run JS during that wait. |
| `await readFile` | Yields; Libuv/Worker Pool perform the read. | Other JS callbacks may run; the handler continues after the Promise settles. |

Throughput and concurrent passengers improve when request-path I/O yields. Latency for one request still includes the real I/O time. Measure; do not assume a number.

## 9. Concurrency vs Parallelism

**Concurrency** means several operations are **in progress** over overlapping time: request A is waiting on a database while request B’s JavaScript runs. **Parallelism** means two things execute **at the same instant** on different cores or threads.

Node.js is highly concurrent for I/O because many sockets can be pending while one JavaScript thread runs callbacks. That is not parallel JavaScript on the main thread. Parallelism appears when the **kernel** handles multiple sockets, when the **Worker Pool** runs `readFile` beside `randomBytes`, when **Worker Threads** run JS elsewhere, or when **several Node.js processes** share load.

```text
Two HTTP requests (conceptual time)

Request A: JS start ---- await fetch -------------- JS resume ---- response
Request B:      JS start ---- await fetch ---- JS resume -- response
Worker/kernel:     (A I/O) (B I/O) overlapping
```

Explanation: B can start while A is waiting. That is concurrency. `Promise.all` from the Parallel vs Sequential lesson starts several awaits together; it still does not run two JavaScript CPU loops in parallel on the main thread.

## 10. I/O-Bound vs CPU-Bound Operations

**I/O-bound** work spends most of its calendar time waiting on another system: SQL, HTTP, disk. Asynchronous APIs are the natural fit. **CPU-bound** work spends that time computing: huge JSON parse, image transforms, tight numeric loops. An `async` keyword does not move that compute off the main thread. While it runs, the Event Loop does not process other callbacks.

Approaches, conceptually: **Worker Threads** for isolated JS compute; **separate processes** or queues for reports; **external services** for encoding; **bounded** batches so one request cannot monopolize the loop. Each adds operational complexity. Ordinary booking lookups should stay I/O-bound and small.

## 11. Node.js Built-in Modules

**Built-in modules** ship with Node.js. The `node:` prefix (`import { join } from "node:path"`) makes the import unambiguously the platform module, not an npm package of the same name.

`node:process` describes the process (`versions`, `env`, `exit`). `node:fs` and `node:fs/promises` read and write files. `node:path` joins paths portably. `node:os` reports `tmpdir`, `arch`, and `platform`. `node:crypto` supplies `randomUUID`, hashes, and more. `node:buffer` is binary data. `node:stream` is incremental I/O. `node:events` is `EventEmitter`.

In Next.js these belong in **server** modules: Route Handlers, Server Components, Server Actions—not in `"use client"` files. They differ from npm packages in that they are not downloaded; they still depend on **this** Node.js version and OS. This lesson does not catalog every method.

## 12. File System Operations

Disk access uses **paths**. `join(tmpdir(), "next-review-nodejs-")` plus `mkdtemp` builds a unique directory with the correct separator on Windows and Unix. Hard-coded `C:\` or `/tmp/a/b` is how lessons break across machines.

The `filesystem-operations.ts` example: (1) `tmpdir()` locates the OS temp root. (2) `mkdtemp` creates a directory only this invocation owns. (3) `join` names `flight.json`. (4) `writeFile` stores fictional JSON. (5) `readFile` loads it asynchronously. (6) JSON is parsed and fields are checked. (7) `finally` calls `rm` so a failed parse still deletes the directory.

Deployments may give you a **read-only** app image, a **writable temp** that vanishes when the instance dies, **no shared disk** across replicas, and **permission** errors. A temp file is not a booking database.

## 13. Cryptographic Operations

Servers need **identifiers**, **integrity checks**, **confidentiality**, **authenticity**, and **password storage**. Those are different problems. `randomUUID()` yields a version-4 UUID useful as a **correlation id** in logs and response headers. It is not a session, not authorization, and not proof of who the caller is.

`createHash("sha256")` is a **one-way digest**. The same UTF-8 input always yields the same hex digest; a different input yields a different digest in practice. Hashing is **not encryption**: you cannot “decrypt” SHA-256. Raw SHA-256 is **not** a password hash: it is too fast and unsalted. Password storage needs a slow, salted algorithm such as **scrypt** or **Argon2**. This lesson does not implement login.

## 14. Environment Variables

Configuration that changes per environment (name of the study app, maximum passengers) should not be compiled into source. **`process.env`** is a map of **strings** (or `undefined`). Next.js can load `.env*` files in an app; this study tree **does not** add those files. `STUDY_APP_NAME` and `STUDY_MAX_PASSENGERS` are read if present, otherwise documented defaults apply. Values must be **validated**: empty names, `0`, negatives, `8.5`, `10`, and `"12abc"` are errors, not silent coercions.

`NEXT_PUBLIC_` names are inlined into **client** JS at `next build`. Unprefixed names stay server-side **unless you pass them as props or JSON**. Server execution is not a secrecy charm. Do not print all of `process.env`.

## 15. Node.js Runtime in Next.js

Node.js is how Next.js **runs** server JS. Static prerender, request-time render, streaming, and traditional revalidation still need that host when the route is on Node.js. `export const runtime = "nodejs"` in `page.tsx`, `layout.tsx`, or `route.ts` makes the requirement **explicit**. It is usually **optional** because Node.js is the default. Exporting it from `nodejs-route-handler.ts` would **not** configure Next.js. Cache Components, if enabled later, forbids the `runtime` export; this lesson leaves that flag off. `handleNodeFlightRequest` is reusable logic; a real `route.ts` must re-export `GET`.

## 16. Server-Side Module Boundaries

`node:fs`, private `process.env`, Node-only SDKs, and privileged business rules must stay out of the **client module graph** (see Composition and Handling Sensitive Data). `import "server-only"` makes a mistaken client import fail at build. It does **not** filter return values. Passing `internalOperationalNotes` into a Client Component still serializes them. Standalone `tsx` scripts in this folder **must not** import `server-only`; Next.js would not be there to resolve it, and `tsx` would fail.

```ts
// Incorrect in a Client Component (documentation only):
// import { readFile } from "node:fs/promises";
```

## 17. Node.js Dependency Compatibility

Node.js is the broadest Next.js server for npm, not a universal solvent. Packages declare **engines.node**, **native addons** (`.node` binaries per OS and CPU), **ESM vs CommonJS**, and **transitive** requirements. A fictional airline SDK that works on your laptop can fail in Linux containers if it ships only `win32-x64` natives, or if it needs Node 22 while production is 20. Read the package README, engine field, and platform matrix. Do not install that SDK here.

## 18. Node.js Deployment Models

The **runtime** is Node.js. The **host** might be a long-running process, a container, or a serverless function.

A **long-running server** keeps one or more processes alive; connections and memory can be reused until restart. **Containers** package the process; orchestration starts and stops replicas; local disk is often ephemeral. **Serverless** invokes a handler; the platform **may** reuse a warm instance, but that is not a contract. In-memory maps are **not** a shared database across instances. Limits on memory, CPU, wall-clock time, and connection counts are platform-specific; this lesson does not invent numbers.

## 19. Performance and Architectural Limitations

Node.js fits I/O-oriented servers. It does not guarantee speed. Bottlenecks include blocking JS, a saturated Worker Pool (default size often four), huge JSON, slow dependencies, unbounded `Promise.all` against a database, and too many connections. **Bounded concurrency** (a queue or a cap of N in-flight calls) is often healthier than firing every query at once. Watch latency, throughput, CPU, memory, **event-loop delay**, and dependency time. Monitoring is a product concern; this lesson does not install it.

## 20. Professional Architectural Scenario

**Flight availability** is I/O-bound HTTP or SQL: `await fetch` or a pool, Node.js `fetch` or driver, timeout and authorization. **Passenger validation** is mostly synchronous CPU on small strings: cheap on the main thread if bounded. **Illustrative totals** are pure arithmetic. **Correlation ids** use `randomUUID` (cheap native). **Private config** is validated `process.env` on the server. **Payment SDK** is I/O plus whatever natives the SDK needs—almost certainly Node.js, never a Client Component. **A large operational report** is CPU- and memory-bound: generating it inside the booking GET handler would stall other passengers; a job queue or Worker Thread is the reasonable direction. None of this is a live PNR.

## 21. Common Mistakes and Misconceptions

Node.js does not have only one thread. The main JavaScript thread is one; Libuv workers and the kernel are others. Implication: a `readFile` in progress does not freeze the kernel.

Not every asynchronous operation uses the Worker Pool. Network I/O usually does not. Implication: “I used async” does not mean “I used a worker.”

`async` functions do not automatically run on another JS thread. Implication: JSON.parse of a 50 MB body still stalls the loop.

`Promise.all` does not guarantee parallel JavaScript. Implication: four CPU loops in `Promise.all` still take turns on one thread.

`setTimeout` is a threshold. Implication: do not write tests that require 0 ms to mean 0.000 ms.

Synchronous APIs are not always wrong. Implication: `readFileSync` in a CLI is fine; in `GET` it is not.

Not all Node packages work everywhere. Implication: check natives and engines.

Local files are not durable serverless storage. Implication: bookings belong in a real store.

Server execution is not secrecy. Implication: do not return secrets as props.

Raw SHA-256 is not a password hash. Implication: use a slow KDF.

Node.js Runtime does not mean every request SSR. Implication: static routes still prerender.

More concurrency is not always faster. Implication: cap parallel origin calls.

```ts
// Incorrect: async does not offload this loop.
// export async function digestAll(rows: string[]): Promise<void> {
//   for (const row of rows) JSON.parse(row);
// }
```

## 22. Consolidation and Key Takeaways

Node.js is V8 plus Libuv plus host APIs. JavaScript on the main thread is a call stack. I/O and some native crypto ride the Event Loop and, when needed, the Worker Pool. Next.js server work uses that model by default. Deployment, rendering strategy, and the client module graph are separate decisions. The next lesson will contrast this host with Edge Runtime; until then, treat Node.js as the general App Router server.

- Node.js is the default Next.js 16 server runtime that gives JavaScript files, sockets, crypto, and npm.
- V8 executes JavaScript; Libuv runs the Event Loop and Worker Pool; the OS owns the devices.
- The main JS thread is not the only thread in the process.
- `async`/`await` yields for Promises; it does not parallelize CPU-bound JavaScript.
- Network I/O usually waits on the kernel; many `fs` and some crypto calls use the Worker Pool.
- Timer delays are thresholds; `setTimeout(0)` versus `setImmediate` is context-dependent.
- Microtasks and `process.nextTick` can starve poll if they never stop scheduling themselves.
- Use `node:fs/promises` on request paths; keep `*Sync` for startup and tools.
- `node:` built-ins belong on the server module graph, not in Client Components.
- `randomUUID` correlates requests; SHA-256 integrity-checks bytes; neither authenticates users nor stores passwords.
- `process.env` values are untrusted strings until you validate them; `NEXT_PUBLIC_` is a client inlining contract.
- `export const runtime = "nodejs"` documents a route; it is optional while Node.js remains the default.

## References

- [Introduction to Node.js](https://nodejs.org/en/learn/getting-started/introduction-to-nodejs)
- [The Node.js Event Loop](https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick)
- [Blocking vs non-blocking](https://nodejs.org/en/learn/asynchronous-work/overview-of-blocking-vs-non-blocking)
- [Don't block the Event Loop](https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop)
- [Process (Node.js 22)](https://nodejs.org/docs/latest-v22.x/api/process.html)
- [File system (Node.js 22)](https://nodejs.org/docs/latest-v22.x/api/fs.html)
- [Path (Node.js 22)](https://nodejs.org/docs/latest-v22.x/api/path.html)
- [Crypto (Node.js 22)](https://nodejs.org/docs/latest-v22.x/api/crypto.html)
- [Worker threads (Node.js 22)](https://nodejs.org/docs/latest-v22.x/api/worker_threads.html)
- [Route Segment Config](https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config)
- [Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers)
- [Environment variables](https://nextjs.org/docs/app/guides/environment-variables)
- [Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
