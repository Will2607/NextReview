/**
 * Learning objective: portable hashing and identifiers via Web Crypto.
 *
 * TextEncoder turns a string into UTF-8 bytes because digest operates on
 * bytes, not UTF-16 string cells. subtle.digest returns a Promise of an
 * ArrayBuffer (raw binary). Uint8Array views each byte for hex formatting.
 * Hashing is deterministic and is not encryption. Raw SHA-256 is not a
 * password KDF. No node:crypto and no Buffer: the conversion stays portable.
 */

function bytesToHex(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let hex = "";
  for (const byte of bytes) {
    hex += byte.toString(16).padStart(2, "0");
  }
  return hex;
}

export function generateWebCorrelationId(): string {
  return globalThis.crypto.randomUUID();
}

export async function calculateWebContentHash(content: string): Promise<string> {
  const bytes = new TextEncoder().encode(content);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  return bytesToHex(digest);
}

export async function demonstrateWebCrypto(): Promise<void> {
  const firstId = generateWebCorrelationId();
  const secondId = generateWebCorrelationId();
  const publicPayload = "AE1001 LIM MAD";
  const firstHash = await calculateWebContentHash(publicPayload);
  const repeatedHash = await calculateWebContentHash(publicPayload);
  const otherHash = await calculateWebContentHash("AE1002 MAD LIM");

  console.info(`identifiers differ: ${firstId !== secondId}`);
  console.info(`same input same hash: ${firstHash === repeatedHash}`);
  console.info(`different input different hash: ${firstHash !== otherHash}`);
  console.info(`sha256: ${firstHash}`);
}

// Expected: true, true, true, then a 64-character lowercase hex digest.
// The same UTF-8 bytes hashed with Node createHash("sha256") match this hex.
// Limitation: the host must provide crypto.subtle. This does not authenticate anyone.

const invokedDirectly = process.argv.some((argument) =>
  argument.endsWith("web-crypto.ts")
);

if (invokedDirectly) {
  void demonstrateWebCrypto();
}
