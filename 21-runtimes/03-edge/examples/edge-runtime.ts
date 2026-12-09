/**
 * Learning objective: list whether common Web Standard APIs exist on
 * *this* process. Availability is not a runtime detector and does not
 * prove Next.js Edge Runtime, a point of presence, or geographic placement.
 *
 * These APIs matter because portable handlers are written against them.
 * They also exist on Node.js 22, so a full printout here is expected
 * and still says nothing about `export const runtime`.
 */

export type RuntimeCapability = {
  name: string;
  available: boolean;
  role: string;
};

function isFunction(value: unknown): boolean {
  return typeof value === "function";
}

export function getWebApiCapabilities(): ReadonlyArray<RuntimeCapability> {
  // globalThis.crypto may be missing on exotic hosts; optional chaining
  // keeps the checks from throwing. typeof never executes the API.
  const cryptoRef = globalThis.crypto;
  return [
    {
      name: "fetch",
      available: isFunction(globalThis.fetch),
      role: "Outbound HTTP using Request/Response.",
    },
    {
      name: "Request",
      available: isFunction(globalThis.Request),
      role: "Incoming HTTP call representation.",
    },
    {
      name: "Response",
      available: isFunction(globalThis.Response),
      role: "Outgoing HTTP call representation.",
    },
    {
      name: "Headers",
      available: isFunction(globalThis.Headers),
      role: "HTTP header map.",
    },
    {
      name: "URL",
      available: isFunction(globalThis.URL),
      role: "Structured URL parsing.",
    },
    {
      name: "TextEncoder",
      available: isFunction(globalThis.TextEncoder),
      role: "UTF-8 string to bytes.",
    },
    {
      name: "ReadableStream",
      available: isFunction(globalThis.ReadableStream),
      role: "Chunked readable body.",
    },
    {
      name: "crypto.randomUUID",
      available: isFunction(cryptoRef?.randomUUID),
      role: "Version-4 UUID generation.",
    },
    {
      name: "crypto.subtle",
      available: cryptoRef?.subtle !== undefined,
      role: "SubtleCrypto (digest and related).",
    },
  ];
}

export function printWebApiCapabilities(): ReadonlyArray<RuntimeCapability> {
  const capabilities = getWebApiCapabilities();
  for (const capability of capabilities) {
    const mark = capability.available ? "available" : "missing";
    console.info(`${capability.name}: ${mark} — ${capability.role}`);
  }
  return capabilities;
}

// Expected on Node.js 22: nine "available" lines. Limitation: a browser
// worker or an isolate can print the same list. Do not infer Edge Runtime
// or a deployment region from this output.

const invokedDirectly = process.argv.some((argument) =>
  argument.endsWith("edge-runtime.ts")
);

if (invokedDirectly) {
  printWebApiCapabilities();
}
