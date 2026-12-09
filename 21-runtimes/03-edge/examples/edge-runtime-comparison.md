# Edge Runtime: Practical Comparison, Verification, and Migration

These notes rest the README distinctions in one place while you run the scripts. They are not speed rankings and they are not a recommendation to enable deprecated Next.js configuration.

## 1. Edge Computing versus Edge Runtime

**Edge Computing** is an architectural pattern: run some operations in distributed locations that may be closer to the requester than a single origin. **Next.js Edge Runtime** is a restricted JavaScript **host** plus the historical `export const runtime = "edge"` switch. Removing that switch does not turn off CDNs, regional Node.js, or worker products. Adding it never guaranteed a Lima point of presence.

## 2. CDN caching versus distributed execution

A CDN answers `madrid.jpg` from a cache of **bytes**. A handler that validates `destination=LIM` **runs code**. Most cache nodes that serve the photograph would not evaluate that TypeScript. The two may share a vendor’s network and still remain different jobs.

## 3. Processes versus JavaScript isolates

Operating-system **processes** and **containers** isolate at OS boundaries. **V8 isolates**, as **Cloudflare Workers** document them, isolate JavaScript heaps inside a runtime process so many scripts can start without a new VM per function. Other vendors may not use isolates. Start-time stories from one platform do not transfer.

## 4. Cold execution versus warm execution

**Cold:** load the module graph, evaluate top-level code, maybe open connections. **Warm:** reuse an instance that already did that work. Reuse is possible and not a contract. Edge hosts are not zero-cold-start environments. Huge imports still cost time wherever they first run.

## 5. Node.js APIs versus Web Standard APIs

`node:fs` and `require` are Node.js (and forbidden on Next.js Edge Runtime). `Request`, `Response`, `fetch`, `TextEncoder`, and Web Streams exist on **Node.js 22** and on many restricted hosts. Portable study code prefers the latter so it can run under `tsx` and under a Next.js Node.js Route Handler without the deprecated flag.

## 6. Node.js crypto versus Web Crypto

`createHash("sha256")` and `crypto.subtle.digest("SHA-256", bytes)` on the same UTF-8 input produce the same hexadecimal digest. Both are **hashes**, not encryption, and neither is a password key-derivation function. The examples use Web Crypto only, with hex via `Uint8Array`, not `Buffer`.

## 7. Complete HTTP responses versus streaming

`Response.json` waits until the object exists, then sends it. A `ReadableStream` body can emit lines earlier. Streaming does not shorten the **sum** of producer delays, and proxies may buffer. HTTP streaming is not React Suspense streaming.

## 8. Local execution versus distributed deployment

`npx tsx` on this Windows machine proves the function returns JSON. It does not prove a PoP in Lima, Next.js Edge Runtime, or production latency. Identical status codes from localhost are not geography.

## 9. Runtime compatibility versus type correctness

`@types/node` can type `readFile` in a file you never run on a restricted host. Compatibility is the **import graph** plus the **actual** host. `tsc` succeeding is necessary hygiene, not a deployment certificate.

## 10. Historical Edge configuration versus current Node.js recommendations

```ts
// Historical, deprecated on Next.js 16. Do not add to new routes.
export const runtime = "edge";
```

Official migration: **delete** that line. Node.js is the default, so no replacement export is required. `proxy.ts` is Node.js and **cannot** set `runtime`. Cache Components, if you enable it later, rejects the `runtime` segment config entirely. This lesson does **not** require you to execute the deprecated export.

## 11. Practical verification

Git Bash from the repository root, using existing `npx tsx` (this repo’s App Router demo is Next.js **16.3.3**). Do not enable Cache Components. Do not change `next.config`. Do not install packages.

```bash
npx tsx 21-runtimes/03-edge/examples/edge-runtime.ts
npx tsx 21-runtimes/03-edge/examples/web-standard-apis.ts
npx tsx 21-runtimes/03-edge/examples/web-crypto.ts
npx tsx 21-runtimes/03-edge/examples/edge-streaming.ts
npx tsx 21-runtimes/03-edge/examples/edge-compatible-logic.ts
npx tsx 21-runtimes/03-edge/examples/edge-route-handler.ts
```

Expected local results:

- Capabilities: `fetch`, `Request`, `Response`, `Headers`, `URL`, `TextEncoder`, `ReadableStream`, `crypto.randomUUID`, and `crypto.subtle` all **available** on Node.js 22.
- Destinations: `destination=lim` → 200; missing query → 400; `XYZ` → 404.
- Crypto: two UUIDs differ; identical public strings hash identically; different strings differ; hex digest is 64 characters.
- Stream: three status lines, then completion.
- Validation: `origin=lim&destination=MAD&passengers=2` succeeds; same origin and destination fails; `passengers=12abc` fails.
- Composed handler: `LIM`/`MAD`/`2` → 200, `estimatedFare` 240, `X-Correlation-Id` set; missing `passengers` or `passengers=10` → 400 with the same header.

Temporary routes in an existing App Router app (seven `../` from `demo-app/app/api/study/portable-flight/route.ts` to the repository root). Copying the example files next to the route is also valid if you prefer shorter imports.

`app/api/study/portable-flight/route.ts`

```ts
import { handlePortableFlightRequest } from "../../../../../../../21-runtimes/03-edge/examples/edge-route-handler";

export function GET(request: Request) {
  return handlePortableFlightRequest(request);
}
```

`app/api/study/portable-stream/route.ts`

```ts
import { createStreamingResponse } from "../../../../../../../21-runtimes/03-edge/examples/edge-streaming";

export function GET() {
  return createStreamingResponse();
}
```

Both use the **default Node.js** Runtime. Do not add `export const runtime = "edge"`.

HTTP checks after `next dev`:

- `GET /api/study/portable-flight?origin=LIM&destination=MAD&passengers=2` → 200, `estimatedFare` 240, `X-Correlation-Id` present, `Cache-Control: no-store`.
- Omit `origin` or `passengers` → 400.
- `origin=LIM&destination=LIM&passengers=2` → 400.
- `passengers=10` or `passengers=12abc` → 400.
- Repeat a valid request and confirm a **new** correlation id.
- `GET /api/study/portable-stream` should yield the three status lines if the client does not buffer them away.
- Run `next build`, then **delete** the temporary `portable-flight` and `portable-stream` folders.

Why these checks have limits:

- Local `tsx` success does **not** prove Next.js Edge Runtime compatibility (and you should not be targeting that deprecated host for new work).
- A 200 from localhost does **not** establish geographic deployment.
- A production build does **not** guarantee every hosting provider’s worker or region map.
- Actual latency must be measured in the deployed environment.

Do not leave the study routes in the demo app after verification.
