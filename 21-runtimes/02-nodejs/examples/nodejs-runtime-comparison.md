# Node.js Runtime: Practical Comparison and Verification

These comparisons restate the README so you can keep the distinctions straight while running the scripts. They are not performance rankings.

## 1. JavaScript engine versus Node.js Runtime

V8 evaluates language and manages the JS heap. Node.js is V8 plus Libuv, `node:*` APIs, and the process. `versions.v8` versus `versions.node` in `nodejs-runtime.ts` is that split.

## 2. Main JavaScript thread versus Worker Pool

Your Route Handler runs on the main JS thread. Many `fs` operations and some crypto run on Libuv workers. Network I/O usually waits on the kernel, not those workers. “Async” does not always mean “worker.”

## 3. Synchronous versus asynchronous execution

Synchronous code occupies the call stack until it returns. `await` yields a Promise continuation. `async` does not relocate CPU loops.

## 4. Blocking versus non-blocking I/O

`readFileSync` prevents other JS on that thread until the read finishes. `await readFile` lets the loop run other callbacks. The disk work still happens.

## 5. Concurrency versus parallelism

Many pending I/O operations is concurrency. Two JS stacks at the same instant needs Worker Threads or extra processes. `Promise.all` overlaps waits; it does not parallelize CPU on one thread.

## 6. I/O-bound versus CPU-bound operations

Availability lookups wait on the network. Huge JSON parse occupies the loop. Reports belong off the booking `GET` path.

## 7. Hashing versus encryption

SHA-256 is a digest. Encryption is reversible with a key. Password storage needs a slow KDF, not raw SHA-256.

## 8. Runtime capabilities versus infrastructure permissions

`node:fs` existing does not mean the platform gave you a durable writable disk. Temp files in `filesystem-operations.ts` vanish by design.

## 9. Long-running servers versus serverless

A long-lived process can reuse connections. A serverless instance may be reused or discarded. Memory is per instance, not a cluster cache.

## 10. Practical verification

Git Bash on Windows, from the repository root, using tooling already present (`npx tsx`). Do not add `.env` files.

```bash
npx tsx 21-runtimes/02-nodejs/examples/nodejs-runtime.ts
npx tsx 21-runtimes/02-nodejs/examples/event-loop.ts
npx tsx 21-runtimes/02-nodejs/examples/filesystem-operations.ts
npx tsx 21-runtimes/02-nodejs/examples/cryptographic-operations.ts
npx tsx 21-runtimes/02-nodejs/examples/environment-variables.ts
npx tsx 21-runtimes/02-nodejs/examples/nodejs-route-handler.ts
```

Invalid config (must throw):

```bash
STUDY_MAX_PASSENGERS=10 npx tsx 21-runtimes/02-nodejs/examples/environment-variables.ts
STUDY_MAX_PASSENGERS=12abc npx tsx 21-runtimes/02-nodejs/examples/environment-variables.ts
```

Temporary Route Handler in an existing App Router app (for example `05-types-of-routers/02-app-router/demo-app`). Do not enable Cache Components. Do not change `next.config`. Count `../` from your `route.ts` to the repo root (seven levels from `demo-app/app/api/study/nodejs-runtime/route.ts`).

`app/api/study/nodejs-runtime/route.ts`

```ts
import { handleNodeFlightRequest } from "../../../../../../../21-runtimes/02-nodejs/examples/nodejs-route-handler";

export const runtime = "nodejs";

export function GET(request: Request) {
  return handleNodeFlightRequest(request);
}
```

Published example flight: **AE1001** (LIM–MAD). Also **AE1002**.

Tests: `GET /api/study/nodejs-runtime?flightNumber=AE1001` (200 JSON, `X-Correlation-Id`); omit `flightNumber` (400); `AE9999` (404); repeat AE1001 and confirm a **new** correlation id (`Cache-Control: no-store`). Run `next build`. Delete the temporary `nodejs-runtime` folder afterward.

Local Node.js success does not prove another OS, native addon, or serverless filesystem will behave the same way.
