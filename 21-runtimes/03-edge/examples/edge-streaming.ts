/**
 * Learning objective: progressive delivery with a pull-based Web Stream.
 *
 * A chunk is one Uint8Array of UTF-8 text. pull runs when the consumer
 * wants data (backpressure). enqueue adds a chunk; close ends the stream;
 * error fails it; cancel stops pending timers so nothing is enqueued after
 * disconnect. Local getReader() demonstrates mechanics, not a PoP, not
 * HTTP flush on a CDN, and not React Suspense streaming.
 */

const STATUS_LINES = [
  "Flight information received.",
  "Availability checked.",
  "Flight information ready.",
] as const;

export function createFlightStatusStream(): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  let index = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let cancelled = false;

  return new ReadableStream<Uint8Array>({
    pull(controller) {
      if (cancelled) {
        return Promise.resolve();
      }
      if (index >= STATUS_LINES.length) {
        controller.close();
        return Promise.resolve();
      }
      // The delay is a stand-in for slow production. It is not I/O. The
      // Promise lets pull wait without occupying the caller synchronously.
      return new Promise<void>((resolve) => {
        timer = setTimeout(() => {
          timer = undefined;
          if (cancelled) {
            resolve();
            return;
          }
          try {
            controller.enqueue(encoder.encode(`${STATUS_LINES[index]}\n`));
            index += 1;
          } catch (error) {
            controller.error(error);
          }
          resolve();
        }, 20);
      });
    },
    cancel() {
      cancelled = true;
      if (timer !== undefined) {
        clearTimeout(timer);
        timer = undefined;
      }
    },
  });
}

export function createStreamingResponse(): Response {
  return new Response(createFlightStatusStream(), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

export async function demonstrateStreamConsumption(): Promise<void> {
  const reader = createFlightStatusStream().getReader();
  const decoder = new TextDecoder();
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      if (value !== undefined) {
        console.info(decoder.decode(value).trimEnd());
      }
    }
  } finally {
    reader.releaseLock();
  }
}

// Expected: three status lines, then the function resolves. Streaming does
// not shorten the sum of the 20 ms pauses. Intermediaries may buffer HTTP.

const invokedDirectly = process.argv.some((argument) =>
  argument.endsWith("edge-streaming.ts")
);

if (invokedDirectly) {
  void demonstrateStreamConsumption();
}
