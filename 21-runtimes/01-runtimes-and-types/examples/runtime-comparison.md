# Runtimes: Practical Comparison and Verification

This note restates the lesson as comparisons you can use while reading code, then shows how to exercise `handleFlightRequest` from an existing App Router app. It does not replace the README, and it does not rank Node.js against Edge on speed.

## 1. JavaScript engine versus runtime environment

The engine evaluates language constructs. The runtime is that engine plus host APIs plus the process or isolate. V8 can compute `100 * 2` in Chrome and in Node.js. Only the Node.js host adds `node:process`. Only a browser host adds `document`. When a Route Handler fails, ask which host was missing, not whether JavaScript “is broken.”

## 2. JavaScript language versus runtime APIs

Promises and `async`/`await` are language. `fetch`, `Request`, `node:fs`, and `document.querySelector` are host APIs. Syntax can be perfect while the API is absent. That is why a DOM-typed Client Component and a Node.js Route Handler disagree at runtime even when both compile.

## 3. Browser environment versus server runtimes

Client Components hydrate in the visitor’s browser. Server Components, Route Handlers, and Server Actions run in a Next.js **server** runtime. `export const runtime` does not move Client Component JavaScript onto Edge or Node.js for the passenger. Browser DOM APIs remain illegal in Route Handlers regardless of `runtime`.

## 4. Node.js Runtime versus Edge Runtime

Node.js is the Next.js 16 default. It supports Node built-ins, ISR, and the traditional `revalidate` option. Edge Runtime documents a Web Standard subset and does not support ISR or general `node:fs`. `export const runtime = "edge"` on App Router files is deprecated. `proxy.ts` is Node.js and cannot set `runtime`. A function written with `Request`/`Response` can still run on Node.js; that is the usual choice.

## 5. Runtime compatibility versus TypeScript type correctness

`@types/node` describing `readFile` means TypeScript knows the API in a Node compilation. Edge Runtime still lacks `node:fs`. A Booking SDK whose nested helper imports `node:crypto` native bindings can fail on Edge even if your file only imports the SDK. Compatibility is the import graph plus the host plus `next build`.

## 6. Runtime configuration versus rendering strategy

`export const runtime = "nodejs"` chooses the server host for a segment. Static generation, request-time rendering, and streaming choose **when** output is produced. A static destination page and a dynamic booking page can share Node.js. Selecting Edge (deprecated) does not describe ISR, streaming, or cache policy.

## 7. Runtime versus deployment infrastructure

Node.js might be a long-lived server, a container, or a serverless function. Edge-compatible workers might run in many regions—or not, depending on the vendor. A Lima visitor plus a distant database can dominate any runtime micro-optimization. Identical JSON from two local routes proves behavior, not geography.

## 8. Practical verification

Do not add routes inside this lesson folder. Use an existing App Router application such as `05-types-of-routers/02-app-router/demo-app` (Next.js 16 in this repository). Do not change that app’s `next.config` to enable Cache Components; Cache Components rejects `runtime` exports. If a host app already enables Cache Components, skip the Edge route rather than fighting the flag.

Create temporary files (adjust `import` depth so it reaches `21-runtimes/01-runtimes-and-types/examples/web-standard-apis.ts`):

`app/api/study/runtime-node/route.ts`

```ts
import { handleFlightRequest } from "../../../../../../../21-runtimes/01-runtimes-and-types/examples/web-standard-apis";

export const runtime = "nodejs";

export function GET(request: Request) {
  return handleFlightRequest(request);
}
```

`app/api/study/runtime-edge/route.ts`

```ts
import { handleFlightRequest } from "../../../../../../../21-runtimes/01-runtimes-and-types/examples/web-standard-apis";

export const runtime = "edge";

export function GET(request: Request) {
  return handleFlightRequest(request);
}
```

From `demo-app/app/api/study/runtime-node/route.ts` the climb to the repository root is seven `../` segments, then `21-runtimes/...`. Count from your actual `route.ts`. Copying `web-standard-apis.ts` next to the route and importing `./web-standard-apis` is also valid.

In development, request:

- `/api/study/runtime-node?flightNumber=AE1001` and `/api/study/runtime-edge?flightNumber=AE1001` (expect 200 JSON for LIM–MAD).
- The same paths without `flightNumber` (expect 400).
- `flightNumber=AE9999` (expect 404).

Run `next build` and read warnings. Next.js 16 may report that `runtime = "edge"` is deprecated; that warning is the current framework stance, not a failure of `handleFlightRequest`. Then delete both temporary route folders.

Local Node.js or `tsx` tests of `web-standard-apis.ts` prove the function, not Edge. Matching JSON from both routes proves the handler is portable across those two hosts in that app, not that work ran near the user. Compilation does not prove a production region or vendor isolate. Measure performance only where you deploy.

You can also run the lesson scripts with an existing `tsx` or `npx tsx` without a Next.js server: `default-runtime.ts` prints local Node.js/V8/platform; `web-standard-apis.ts` prints `200`, `400`, and `404` for the three sample URLs.
