import { memoryUsage } from "node:process";
import { getHeapStatistics } from "node:v8";

// ============================================================
// 1. Measuring Node.js Process Memory
// ============================================================

// All memory measurements are expressed in bytes.
//
// This module is intended for Node.js execution and must
// not be imported into browser or Edge Runtime components.

interface ProcessMemorySnapshot {
  rss: number;
  heapTotal: number;
  heapUsed: number;
  external: number;
  arrayBuffers: number;
}

export function captureMemorySnapshot(): ProcessMemorySnapshot {
  return memoryUsage();
}

// Convert bytes into mebibytes (MiB).
// One MiB represents 1,048,576 bytes.

function bytesToMiB(bytes: number): number {
  return Number((bytes / 1024 / 1024).toFixed(2));
}

export function getMemoryReport() {
  const snapshot = captureMemorySnapshot();

  return {
    rssMiB: bytesToMiB(snapshot.rss),
    heapTotalMiB: bytesToMiB(snapshot.heapTotal),
    heapUsedMiB: bytesToMiB(snapshot.heapUsed),
    externalMiB: bytesToMiB(snapshot.external),
    arrayBuffersMiB: bytesToMiB(
      snapshot.arrayBuffers,
    ),
  };
}

// ============================================================
// 2. Inspecting V8 Heap Capacity
// ============================================================

// heapTotal describes currently allocated heap space.
//
// The V8 heap size limit describes a different concept:
// the maximum managed heap capacity permitted by V8.

export function getV8HeapReport() {
  const statistics = getHeapStatistics();

  return {
    allocatedHeapMiB: bytesToMiB(
      statistics.total_heap_size,
    ),

    usedHeapMiB: bytesToMiB(
      statistics.used_heap_size,
    ),

    heapLimitMiB: bytesToMiB(
      statistics.heap_size_limit,
    ),
  };
}

// ============================================================
// 3. Comparing Memory Measurements
// ============================================================

// Positive values indicate an increase between measurements.
// Negative values indicate a decrease.
//
// A difference between two measurements does not independently
// establish whether an application has a memory leak.

export function compareMemorySnapshots(
  before: ProcessMemorySnapshot,
  after: ProcessMemorySnapshot,
) {
  return {
    rssChangeMiB: bytesToMiB(
      after.rss - before.rss,
    ),

    heapTotalChangeMiB: bytesToMiB(
      after.heapTotal - before.heapTotal,
    ),

    heapUsedChangeMiB: bytesToMiB(
      after.heapUsed - before.heapUsed,
    ),

    externalChangeMiB: bytesToMiB(
      after.external - before.external,
    ),

    arrayBuffersChangeMiB: bytesToMiB(
      after.arrayBuffers - before.arrayBuffers,
    ),
  };
}

// ============================================================
// 4. Observing an Application Operation
// ============================================================

// The original operation's return value and errors are preserved.
//
// The resulting measurements describe the entire process,
// not exclusively the operation being observed.

export async function observeOperationMemory<T>(
  operationName: string,
  operation: () => Promise<T>,
): Promise<T> {
  const before = captureMemorySnapshot();

  try {
    return await operation();
  } finally {
    const after = captureMemorySnapshot();

    console.info("[Memory Observation]", {
      operation: operationName,

      changes: compareMemorySnapshots(
        before,
        after,
      ),
    });
  }

  // Garbage collection, other requests and background
  // activity can influence the observed differences.
}

// ============================================================
// 5. Bounded In-Memory Cache
// ============================================================

// A cache entry stores the associated value and its
// expiration timestamp.

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

// This educational cache uses:
//
// - A maximum number of entries.
// - Time-based expiration.
// - Least Recently Used (LRU) eviction.
//
// An entry-count limit does not establish a fixed byte limit.

export class BoundedCache<T> {
  private readonly entries =
    new Map<string, CacheEntry<T>>();

  constructor(
    private readonly maxEntries: number,
    private readonly ttlMs: number,
  ) {
    // Prevent invalid cache capacity configurations.
    if (
      !Number.isSafeInteger(maxEntries) ||
      maxEntries <= 0
    ) {
      throw new RangeError(
        "Cache capacity must be a positive integer.",
      );
    }

    // Every cache entry must have a valid lifetime.
    if (
      !Number.isFinite(ttlMs) ||
      ttlMs <= 0
    ) {
      throw new RangeError(
        "Cache TTL must be a positive duration.",
      );
    }
  }

  get(key: string): T | undefined {
    const entry = this.entries.get(key);

    if (!entry) {
      return undefined;
    }

    // Expired entries are removed when accessed.
    if (entry.expiresAt <= Date.now()) {
      this.entries.delete(key);

      return undefined;
    }

    // Map preserves insertion order.
    //
    // Removing and reinserting an accessed entry moves
    // it to the most recently used position.
    this.entries.delete(key);
    this.entries.set(key, entry);

    return entry.value;
  }

  set(key: string, value: T): void {
    // Remove expired entries before evaluating capacity.
    this.deleteExpiredEntries();

    // Updating an existing key also updates its
    // position in the LRU ordering.
    this.entries.delete(key);

    if (this.entries.size >= this.maxEntries) {
      const oldestEntry =
        this.entries.keys().next();

      if (!oldestEntry.done) {
        // Evict the least recently used entry.
        this.entries.delete(oldestEntry.value);
      }
    }

    this.entries.set(key, {
      value,
      expiresAt: Date.now() + this.ttlMs,
    });
  }

  deleteExpiredEntries(): number {
    const currentTime = Date.now();

    let removedEntries = 0;

    for (const [key, entry] of this.entries) {
      if (entry.expiresAt <= currentTime) {
        this.entries.delete(key);

        removedEntries++;
      }
    }

    return removedEntries;
  }

  clear(): void {
    // Remove retained references to cached values.
    this.entries.clear();
  }

  get size(): number {
    // Report the current number of stored entries.
    // Expired entries may remain until cleanup occurs.
    return this.entries.size;
  }
}

// ============================================================
// 6. Practical Inventory Cache
// ============================================================

interface FlightAvailability {
  flightNumber: string;
  availableSeats: number;
}

export function demonstrateBoundedCache(): void {
  // The cache retains no more than three entries.
  // Each entry remains valid for sixty seconds.
  const inventoryCache =
    new BoundedCache<FlightAvailability>(
      3,
      60_000,
    );

  inventoryCache.set("AX101", {
    flightNumber: "AX101",
    availableSeats: 24,
  });

  inventoryCache.set("AX202", {
    flightNumber: "AX202",
    availableSeats: 12,
  });

  inventoryCache.set("AX303", {
    flightNumber: "AX303",
    availableSeats: 8,
  });

  // Accessing AX101 makes it the most recently used entry.
  inventoryCache.get("AX101");

  // Adding AX404 causes AX202 to be evicted because
  // the cache has reached its maximum capacity.
  inventoryCache.set("AX404", {
    flightNumber: "AX404",
    availableSeats: 15,
  });

  console.info("[Inventory Cache]", {
    size: inventoryCache.size,

    evictedFlight: inventoryCache.get("AX202"),

    retainedFlight: inventoryCache.get("AX101"),
  });

  // Explicitly release the cache contents when the
  // cache is no longer required by this demonstration.
  inventoryCache.clear();
}

// ============================================================
// 7. Incremental Batch Processing
// ============================================================

// The source is asynchronous so that records can be retrieved
// incrementally rather than loading a complete dataset.
//
// The processor must avoid retaining all processed batches
// if the objective is to minimise peak memory consumption.

export async function processInBatches<T>(
  source: AsyncIterable<T>,
  batchSize: number,
  processBatch: (
    records: readonly T[],
  ) => Promise<void>,
): Promise<void> {
  if (
    !Number.isSafeInteger(batchSize) ||
    batchSize <= 0
  ) {
    throw new RangeError(
      "Batch size must be a positive integer.",
    );
  }

  let currentBatch: T[] = [];

  for await (const record of source) {
    currentBatch.push(record);

    if (currentBatch.length === batchSize) {
      // Complete the current batch before processing
      // additional records.
      await processBatch(currentBatch);

      // Replace the array to release the local reference
      // to the previously processed batch.
      currentBatch = [];
    }
  }

  // Process any remaining records that do not form
  // a complete batch.
  if (currentBatch.length > 0) {
    await processBatch(currentBatch);
  }
}

// ============================================================
// 8. Financial Transaction Processing
// ============================================================

interface FinancialTransaction {
  id: string;
  amountInCents: number;
}

// Simulate records arriving incrementally from a financial
// transaction source.
//
// A real implementation could use database cursors,
// paginated queries or a streaming data source.

async function* generateTransactionStream():
  AsyncGenerator<FinancialTransaction> {
  for (let index = 1; index <= 100; index++) {
    yield {
      id: `transaction-${index}`,
      amountInCents: index * 100,
    };
  }
}

export async function demonstrateBatchProcessing():
  Promise<void> {
  let processedTransactions = 0;
  let totalAmountInCents = 0;

  await observeOperationMemory(
    "transactions.aggregate",
    async () => {
      await processInBatches(
        generateTransactionStream(),
        20,
        async (transactions) => {
          // Retain only the information required for
          // the final aggregated financial result.
          for (const transaction of transactions) {
            processedTransactions++;

            totalAmountInCents +=
              transaction.amountInCents;
          }
        },
      );
    },
  );

  console.info("[Transaction Summary]", {
    processedTransactions,
    totalAmountInCents,
  });

  // No complete transaction collection is retained.
  // Only the aggregated result remains useful.
}

// ============================================================
// 9. Controlled Concurrency
// ============================================================

// Process operations in groups to limit the number of
// simultaneously active tasks.
//
// This implementation waits for each group's completion
// before beginning the next group.
//
// It does not accumulate the operation results.

export async function processWithConcurrencyLimit<T>(
  items: readonly T[],
  concurrencyLimit: number,
  operation: (item: T) => Promise<void>,
): Promise<void> {
  if (
    !Number.isSafeInteger(concurrencyLimit) ||
    concurrencyLimit <= 0
  ) {
    throw new RangeError(
      "Concurrency limit must be a positive integer.",
    );
  }

  for (
    let index = 0;
    index < items.length;
    index += concurrencyLimit
  ) {
    const group = items.slice(
      index,
      index + concurrencyLimit,
    );

    // Wait for every already-started operation to settle,
    // even when an individual operation fails.
    const results = await Promise.allSettled(
      group.map(async (item) => {
        await operation(item);
      }),
    );

    const failedResult = results.find(
      (result): result is PromiseRejectedResult =>
        result.status === "rejected",
    );

    if (failedResult) {
      // Stop scheduling additional groups when an
      // operation fails.
      throw failedResult.reason;
    }
  }

  // This example limits active execution but assumes the
  // input collection is already available in memory.
  //
  // Large datasets may additionally require streaming
  // or incremental retrieval.
}

// ============================================================
// 10. Processing Inventory Providers
// ============================================================

interface InventoryProvider {
  id: string;
  name: string;
}

const inventoryProviders:
  readonly InventoryProvider[] = [
    {
      id: "provider-1",
      name: "Primary Inventory",
    },
    {
      id: "provider-2",
      name: "Regional Inventory",
    },
    {
      id: "provider-3",
      name: "Partner Inventory",
    },
    {
      id: "provider-4",
      name: "International Inventory",
    },
  ];

export async function demonstrateControlledConcurrency():
  Promise<void> {
  await processWithConcurrencyLimit(
    inventoryProviders,
    2,
    async (provider) => {
      // Simulate an operation involving an inventory provider.
      // No external network request is performed.
      console.info("[Inventory Processing]", {
        provider: provider.name,
      });
    },
  );

  // At most two provider operations are active at once
  // within this processing function.
}

// ============================================================
// 11. Explicit Timer Cleanup
// ============================================================

// Timers can retain references through their callbacks.
//
// The caller is responsible for invoking cleanup when
// the polling operation is no longer necessary.

export function startPolling(
  operation: () => void,
  intervalMs: number,
): () => void {
  if (
    !Number.isInteger(intervalMs) ||
    intervalMs < 1 ||
    intervalMs > 2_147_483_647
  ) {
    throw new RangeError(
      "Polling interval is outside the supported range.",
    );
  }

  const timer = setInterval(
    operation,
    intervalMs,
  );

  // Return an explicit cleanup function.
  return () => {
    clearInterval(timer);
  };
}

// This utility is not automatically invoked.
//
// It accepts synchronous polling callbacks. Asynchronous
// polling may require additional concurrency management.

// ============================================================
// 12. Resource Cleanup with try-finally
// ============================================================

// A resource may require explicit release even when an
// associated business operation throws an exception.

interface DisposableResource {
  dispose(): void | Promise<void>;
}

export async function withResource<
  TResource extends DisposableResource,
  TResult,
>(
  resource: TResource,
  operation: (
    resource: TResource,
  ) => Promise<TResult>,
): Promise<TResult> {
  try {
    // Execute the operation while the resource is available.
    return await operation(resource);
  } finally {
    // Attempt resource cleanup regardless of whether
    // the business operation succeeded or failed.
    await resource.dispose();
  }

  // A production implementation may also need to define
  // how disposal failures interact with operation errors.
}

// ============================================================
// 13. React Event Listener Cleanup
// ============================================================

// This example belongs in a separate client-side module.
//
// Do not copy the Node.js imports from this educational
// file into the Client Component.

/*

"use client";

import { useEffect, useState } from "react";

export function useResponsiveDashboard() {
  const [viewportWidth, setViewportWidth] =
    useState<number | null>(null);

  useEffect(() => {
    function handleResize(): void {
      setViewportWidth(window.innerWidth);
    }

    // Read the initial viewport width on the client.
    handleResize();

    // Register the listener when the component becomes active.
    window.addEventListener("resize", handleResize);

    // Remove the same listener when the effect is cleaned up.
    return () => {
      window.removeEventListener(
        "resize",
        handleResize,
      );
    };
  }, []);

  return viewportWidth;
}

*/

// ============================================================
// 14. Cancelling Unnecessary Browser Operations
// ============================================================

// This example demonstrates resource cleanup when a
// Client Component initiates an asynchronous operation.
//
// The supplied loader must support AbortSignal.
//
// Keep the loader reference stable unless the request
// should intentionally be restarted.

/*

"use client";

import { useEffect, useState } from "react";

interface ProductSummary {
  id: string;
  name: string;
}

type ProductLoader = (
  signal: AbortSignal,
) => Promise<ProductSummary>;

export function useProductSummary(
  loadProduct: ProductLoader,
) {
  const [product, setProduct] =
    useState<ProductSummary | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    void loadProduct(controller.signal)
      .then((result) => {
        // Prevent updates from an obsolete operation.
        if (!controller.signal.aborted) {
          setProduct(result);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          console.error(
            "Product information could not be loaded.",
          );
        }
      });

    // Request cancellation when the component unmounts
    // or the loader changes.
    return () => {
      controller.abort();
    };
  }, [loadProduct]);

  return product;
}

*/

// ============================================================
// 15. Local Memory Diagnostics
// ============================================================

// This demonstration runs only when explicitly invoked.
//
// Actual results depend on the Node.js version, runtime state
// and resources available to the process.

export function demonstrateMemoryDiagnostics(): void {
  console.info(
    "[Process Memory]",
    getMemoryReport(),
  );

  console.info(
    "[V8 Heap Statistics]",
    getV8HeapReport(),
  );
}