/**
 * Learning objective: randomUUID correlates requests; SHA-256 digests
 * bytes. Neither encrypts, authenticates, nor stores passwords.
 */

import { createHash, randomUUID } from "node:crypto";

const PUBLIC_FLIGHT_LINE = "AE1001 LIM MAD";
const OTHER_FLIGHT_LINE = "AE1002 MAD LIM";

export function generateCorrelationId(): string {
  // RFC 4122 version-4 UUID from node:crypto. Collision-resistant for
  // log correlation; not a proof of identity.
  return randomUUID();
}

export function calculateContentHash(content: string): string {
  // Deterministic SHA-256 hex. Same UTF-8 in ⇒ same digest out.
  return createHash("sha256").update(content, "utf8").digest("hex");
}

export type CryptographicDemonstration = {
  firstCorrelationId: string;
  secondCorrelationId: string;
  identifiersDiffer: boolean;
  firstHash: string;
  repeatedHash: string;
  hashesMatchForSameInput: boolean;
  otherHash: string;
  hashesDifferForDifferentInput: boolean;
};

export function demonstrateCryptographicOperations(): CryptographicDemonstration {
  const firstCorrelationId = generateCorrelationId();
  const secondCorrelationId = generateCorrelationId();
  const firstHash = calculateContentHash(PUBLIC_FLIGHT_LINE);
  const repeatedHash = calculateContentHash(PUBLIC_FLIGHT_LINE);
  const otherHash = calculateContentHash(OTHER_FLIGHT_LINE);

  return {
    firstCorrelationId,
    secondCorrelationId,
    identifiersDiffer: firstCorrelationId !== secondCorrelationId,
    firstHash,
    repeatedHash,
    hashesMatchForSameInput: firstHash === repeatedHash,
    otherHash,
    hashesDifferForDifferentInput: firstHash !== otherHash,
  };
}

// Expected: identifiersDiffer true; hashesMatchForSameInput true;
// hashesDifferForDifferentInput true. Limitation: SHA-256 is not
// encryption and is too fast/unsalted for passwords (use scrypt/Argon2).

const invokedDirectly = process.argv.some((argument) =>
  argument.endsWith("cryptographic-operations.ts")
);

if (invokedDirectly) {
  const demonstration = demonstrateCryptographicOperations();
  console.info(`identifiers differ: ${demonstration.identifiersDiffer}`);
  console.info(`same input same hash: ${demonstration.hashesMatchForSameInput}`);
  console.info(
    `different input different hash: ${demonstration.hashesDifferForDifferentInput}`
  );
}
