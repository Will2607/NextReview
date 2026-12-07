/**
 * Learning objective: Next.js recognizes the literals "nodejs" and
 * "edge" as route-segment runtime values. This module only describes
 * those values. It does not configure any route.
 */

export type RuntimeType = "nodejs" | "edge";

const RUNTIME_DESCRIPTIONS: Record<RuntimeType, string> = {
  nodejs:
    "Node.js is the default Next.js 16 server runtime. It can use Node.js built-ins, a wide npm surface, and modern Web Standard APIs. ISR and the traditional revalidate option belong here. File APIs exist only as language bindings; durable storage still depends on the host.",
  edge:
    "Edge Runtime is a restricted server environment documented around Web Standard APIs (Request, Response, URL, fetch). It does not generally provide node:fs or ISR. In Next.js 16, export const runtime = \"edge\" on App Router route files is deprecated. Prefer Node.js unless a later Edge lesson and platform requirement say otherwise.",
};

export function describeRuntime(runtime: RuntimeType): string {
  // Educational copy keyed by the same strings Next.js uses. Calling
  // this function does not switch the process or a route's runtime.
  return RUNTIME_DESCRIPTIONS[runtime];
}

// In a supported Next.js route file (page.tsx, layout.tsx, or route.ts):
// export const runtime = "nodejs";
//
// In another supported Next.js route file (deprecated in Next.js 16):
// export const runtime = "edge";
//
// Those exports configure only the route module that contains them as
// string literals. This file is a utility, so Next.js ignores any
// runtime constant defined here. Do not export two runtime values from
// one route module. Do not re-export runtime from this helper into a
// page and expect the framework to discover it.
//
// Expected: describeRuntime("nodejs") and describeRuntime("edge") return
// the strings above. Limitation: RuntimeType is a TypeScript union, not
// a Next.js API.

const invokedDirectly = process.argv.some((argument) =>
  argument.endsWith("runtime-configuration.ts")
);

if (invokedDirectly) {
  console.info(describeRuntime("nodejs"));
  console.info(describeRuntime("edge"));
}
