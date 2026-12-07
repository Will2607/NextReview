/**
 * Learning objective: each operation implies an environment. Compatibility
 * is that implication plus the import graph, not a TypeScript type.
 * This module never calls unsupported APIs and never imports node:fs.
 */

export type CapabilityCategory =
  | "web-standard-http"
  | "nodejs-builtin"
  | "nodejs-file-system"
  | "browser-dom";

export type CompatibilityNote = {
  operation: string;
  category: CapabilityCategory;
  whatItDoes: string;
  nodejsRuntime: string;
  edgeRuntime: string;
  browser: string;
};

export function explainCompatibility(): ReadonlyArray<CompatibilityNote> {
  return [
    {
      operation: "Parse a flight URL with new URL(request.url)",
      category: "web-standard-http",
      whatItDoes:
        "Turns the request address into pathname and search params such as flightNumber.",
      nodejsRuntime:
        "Supported in modern Node.js. Typical for Route Handlers on the default runtime.",
      edgeRuntime:
        "Supported in the documented Edge Runtime Web Standard subset.",
      browser:
        "Supported. The page URL is a different host object than a Route Handler Request.",
    },
    {
      operation: "Create JSON with Response.json({ flightNumber })",
      category: "web-standard-http",
      whatItDoes:
        "Builds an HTTP response with a JSON body and a status code.",
      nodejsRuntime: "Supported in modern Node.js and Next.js Route Handlers.",
      edgeRuntime: "Supported in the documented Edge Runtime subset.",
      browser:
        "Response exists in fetch. Rendering UI still uses DOM APIs, not Route Handlers.",
    },
    {
      operation: "Read a local file with node:fs/promises",
      category: "nodejs-file-system",
      whatItDoes:
        "Reads bytes from a path the operating system exposes to the process.",
      nodejsRuntime:
        "The API exists. The deployment may still use an ephemeral or read-only disk.",
      edgeRuntime:
        "Not generally available. Importing node:fs, even through a nested SDK, is incompatible.",
      browser: "Not available. Pages cannot read the server disk.",
    },
    {
      operation: "Access a DOM node with document.querySelector(\"main\")",
      category: "browser-dom",
      whatItDoes:
        "Queries the HTML document in a browser tab after HTML exists.",
      nodejsRuntime:
        "Unsupported in a Route Handler or Server Component. There is no document.",
      edgeRuntime: "Unsupported. Edge is a server isolate, not a DOM.",
      browser: "Supported in Client Components after the document exists.",
    },
  ];
}

// Unsupported Edge illustration (documentation only). Do not uncomment
// in an Edge route; do not import node:fs from this educational file.
// import { readFile } from "node:fs/promises";
// const notes = await readFile("/var/secrets/ops.txt", "utf8");
//
// Expected: explainCompatibility() returns four notes. Limitation: this
// is not a complete API matrix, a package checker, or a runtime probe.

const invokedDirectly = process.argv.some((argument) =>
  argument.endsWith("runtime-compatibility.ts")
);

if (invokedDirectly) {
  for (const note of explainCompatibility()) {
    console.info(`${note.operation} [${note.category}]`);
  }
}
