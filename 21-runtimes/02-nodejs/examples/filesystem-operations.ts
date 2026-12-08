/**
 * Learning objective: asynchronous fs work on a unique temp directory
 * this invocation creates, then always attempt to delete that directory.
 */

import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

export type StoredFlightRecord = {
  flightNumber: string;
  origin: string;
  destination: string;
};

export type FileSystemDemonstration = {
  temporaryDirectory: string;
  fileName: string;
  record: StoredFlightRecord;
};

function isStoredFlightRecord(value: unknown): value is StoredFlightRecord {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  if (
    !("flightNumber" in value) ||
    !("origin" in value) ||
    !("destination" in value)
  ) {
    return false;
  }
  return (
    typeof value.flightNumber === "string" &&
    value.flightNumber.length > 0 &&
    typeof value.origin === "string" &&
    value.origin.length > 0 &&
    typeof value.destination === "string" &&
    value.destination.length > 0
  );
}

export async function demonstrateFileSystemOperations(): Promise<FileSystemDemonstration> {
  // join + tmpdir stay portable (win32 vs POSIX separators).
  const directory = await mkdtemp(join(tmpdir(), "next-review-nodejs-"));
  const fileName = "flight.json";
  const filePath = join(directory, fileName);
  const outbound: StoredFlightRecord = {
    flightNumber: "AE1001",
    origin: "LIM",
    destination: "MAD",
  };

  try {
    // Async write/read so this pattern can sit on a request path without
    // holding the main thread in a *Sync syscall for the whole copy.
    await writeFile(filePath, `${JSON.stringify(outbound, null, 2)}\n`, "utf8");
    const raw = await readFile(filePath, "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (!isStoredFlightRecord(parsed)) {
      throw new Error("Temporary flight JSON did not match the expected fields.");
    }
    return {
      temporaryDirectory: directory,
      fileName,
      record: parsed,
    };
  } finally {
    // Cleanup even when JSON.parse throws. force: ignore if already gone.
    await rm(directory, { recursive: true, force: true });
  }
}

// Expected: returned record AE1001 LIM-MAD; directory removed afterward.
// Limitation: temp disks can be ephemeral or read-only in deployments.
// This function never accepts a caller path and never walks the repo.

const invokedDirectly = process.argv.some((argument) =>
  argument.endsWith("filesystem-operations.ts")
);

if (invokedDirectly) {
  void demonstrateFileSystemOperations().then((result) => {
    console.info(
      `${result.record.flightNumber} ${result.record.origin}-${result.record.destination}`
    );
    console.info(`cleaned up ${result.fileName}`);
  });
}
