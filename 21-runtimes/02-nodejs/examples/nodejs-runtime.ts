/**
 * Learning objective: inspect this Node.js process (runtime), which is
 * not the same as the machines, regions, or serverless limits that host it.
 */

import { arch, platform } from "node:os";
import { versions } from "node:process";

export type NodeRuntimeDetails = {
  nodeVersion: string;
  v8Version: string;
  libuvVersion: string;
  operatingSystemPlatform: string;
  cpuArchitecture: string;
};

export function getNodeRuntimeDetails(): NodeRuntimeDetails {
  // versions.node / v8 / uv describe this Node.js build. platform and
  // arch describe the OS and CPU the process is running on right now.
  return {
    nodeVersion: versions.node,
    v8Version: versions.v8,
    libuvVersion: versions.uv ?? "unknown",
    operatingSystemPlatform: platform(),
    cpuArchitecture: arch(),
  };
}

export function printNodeRuntimeDetails(): NodeRuntimeDetails {
  const details = getNodeRuntimeDetails();
  console.info(`Node.js version: ${details.nodeVersion}`);
  console.info(`V8 JavaScript engine version: ${details.v8Version}`);
  console.info(`Libuv version: ${details.libuvVersion}`);
  console.info(`Operating system platform: ${details.operatingSystemPlatform}`);
  console.info(`CPU architecture: ${details.cpuArchitecture}`);
  return details;
}

// Expected: five labeled lines for the local process. Limitation: this
// does not report hostnames, users, env maps, or a Next.js route's
// `export const runtime`. Another deployment can print different values.

const invokedDirectly = process.argv.some((argument) =>
  argument.endsWith("nodejs-runtime.ts")
);

if (invokedDirectly) {
  printNodeRuntimeDetails();
}
