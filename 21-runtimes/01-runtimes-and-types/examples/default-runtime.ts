/**
 * Learning objective: Node.js exposes process information that the
 * JavaScript language does not define. This module reads that host
 * data. It is a local Node.js script, not a Next.js runtime detector.
 */

import { platform, versions } from "node:process";

export type RuntimeInformation = {
  nodeVersion: string;
  javascriptEngineVersion: string;
  operatingSystemPlatform: string;
};

export function getRuntimeInformation(): RuntimeInformation {
  // versions.node is the Node.js runtime version for this process.
  // versions.v8 is the engine embedded in that runtime. platform is
  // the OS of the machine running the process (win32, linux, darwin).
  return {
    nodeVersion: versions.node,
    javascriptEngineVersion: versions.v8,
    operatingSystemPlatform: platform,
  };
}

export function printRuntimeInformation(): RuntimeInformation {
  const information = getRuntimeInformation();
  console.info(`Node.js version: ${information.nodeVersion}`);
  console.info(
    `JavaScript engine (V8) version: ${information.javascriptEngineVersion}`
  );
  console.info(
    `Operating system platform: ${information.operatingSystemPlatform}`
  );
  return information;
}

// Expected: labels print for the local Node.js process. A Next.js route
// that never imports this file can still run on Node.js or, historically,
// Edge. This script cannot prove a route's `export const runtime`.
// Limitation: node:process is unavailable in Edge Runtime. Do not use
// these fields as an Edge probe. Do not print env vars or credentials.

const invokedDirectly = process.argv.some((argument) =>
  argument.endsWith("default-runtime.ts")
);

if (invokedDirectly) {
  printRuntimeInformation();
}
