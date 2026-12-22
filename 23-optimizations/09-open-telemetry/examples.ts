// ============================================================
// 1. Dependency-Free Trace Representation
// ============================================================

// These interfaces represent simplified telemetry data
// for educational purposes. They are not OpenTelemetry SDK types.

type SpanStatus = "UNSET" | "OK" | "ERROR";

type SpanKind = "SERVER" | "CLIENT" | "INTERNAL";

interface TraceSpan {
  traceId: string;
  spanId: string;
  parentSpanId: string | null;
  service: string;
  name: string;
  kind: SpanKind;
  startTimeMs: number;
  durationMs: number;
  status: SpanStatus;
}

// All spans in this example belong to the same logical
// checkout operation across multiple services.
const traceId = "4bf92f3577b34da6a3ce929d0e0e4736";

const checkoutSpanId = "0000000000000001";
const inventorySpanId = "0000000000000002";
const paymentSpanId = "0000000000000004";

// Hypothetical telemetry collected from a reservation platform.
// Start times are relative offsets, not real Unix timestamps.
export const checkoutTrace: readonly TraceSpan[] = [
  {
    traceId,
    spanId: checkoutSpanId,
    parentSpanId: null,
    service: "reservation-web",
    name: "checkout.process",
    kind: "SERVER",
    startTimeMs: 0,
    durationMs: 650,
    status: "UNSET",
  },
  {
    traceId,
    spanId: inventorySpanId,
    parentSpanId: checkoutSpanId,
    service: "reservation-web",
    name: "inventory.request",
    kind: "CLIENT",
    startTimeMs: 10,
    durationMs: 120,
    status: "UNSET",
  },
  {
    traceId,
    spanId: "0000000000000003",
    parentSpanId: inventorySpanId,
    service: "inventory-service",
    name: "inventory.lookup",
    kind: "SERVER",
    startTimeMs: 15,
    durationMs: 105,
    status: "UNSET",
  },
  {
    traceId,
    spanId: paymentSpanId,
    parentSpanId: checkoutSpanId,
    service: "reservation-web",
    name: "payment.request",
    kind: "CLIENT",
    startTimeMs: 135,
    durationMs: 440,
    status: "UNSET",
  },
  {
    traceId,
    spanId: "0000000000000005",
    parentSpanId: paymentSpanId,
    service: "payment-service",
    name: "payment.authorize",
    kind: "SERVER",
    startTimeMs: 150,
    durationMs: 405,
    status: "UNSET",
  },
  {
    traceId,
    spanId: "0000000000000006",
    parentSpanId: checkoutSpanId,
    service: "reservation-web",
    name: "reservation.confirm",
    kind: "INTERNAL",
    startTimeMs: 580,
    durationMs: 60,
    status: "UNSET",
  },
];

// ============================================================
// 2. Inspecting Parent-Child Relationships
// ============================================================

// Identify the root span representing the overall operation.
// The supplied collection is assumed to contain a complete trace.
export function findRootSpan(
  spans: readonly TraceSpan[],
): TraceSpan | undefined {
  return spans.find((span) => span.parentSpanId === null);
}

// Retrieve the direct children of a particular span.
// Match both identifiers to maintain the trace relationship.
export function findChildSpans(
  spans: readonly TraceSpan[],
  parent: TraceSpan,
): TraceSpan[] {
  return spans
    .filter(
      (span) =>
        span.traceId === parent.traceId &&
        span.parentSpanId === parent.spanId,
    )
    .sort((first, second) => first.startTimeMs - second.startTimeMs);
}

// ============================================================
// 3. Identifying Expensive Operations
// ============================================================

// Find the longest direct child of a span.
//
// This is a simple investigation heuristic, not a complete
// critical-path analysis for concurrent distributed operations.
export function findSlowestChild(
  spans: readonly TraceSpan[],
  parent: TraceSpan,
): TraceSpan | undefined {
  const children = findChildSpans(spans, parent);

  return children.reduce<TraceSpan | undefined>(
    (slowest, current) => {
      if (!slowest || current.durationMs > slowest.durationMs) {
        return current;
      }

      return slowest;
    },
    undefined,
  );
}

// ============================================================
// 4. Analysing a Hypothetical Checkout Trace
// ============================================================

// This function runs only when explicitly invoked.
// It analyses static data rather than collecting real telemetry.
export function demonstrateTraceAnalysis(): void {
  const root = findRootSpan(checkoutTrace);

  if (!root) {
    return;
  }

  const children = findChildSpans(checkoutTrace, root);

  const slowestChild = findSlowestChild(checkoutTrace, root);

  console.info("[Checkout Trace]", {
    traceId: root.traceId,
    operation: root.name,
    totalDurationMs: root.durationMs,
  });

  console.table(
    children.map((span) => ({
      operation: span.name,
      service: span.service,
      durationMs: span.durationMs,
      status: span.status,
    })),
  );

  if (slowestChild) {
    console.info("[Potential Bottleneck]", {
      operation: slowestChild.name,
      durationMs: slowestChild.durationMs,
    });

    // Inspect operations nested within the slowest direct child.
    console.table(
      findChildSpans(checkoutTrace, slowestChild).map((span) => ({
        operation: span.name,
        service: span.service,
        durationMs: span.durationMs,
      })),
    );
  }

  // Nested span durations must not be added to the root duration.
  // The root already represents the complete elapsed operation time.
}

// ============================================================
// 5. Real Next.js OpenTelemetry Integration
// ============================================================

// The following example requires @vercel/otel.
// It belongs in the instrumentation.ts file of a real Next.js app.
//
// It remains commented because this collection must not install
// additional dependencies or modify an existing application.

/*

import { registerOTel } from "@vercel/otel";

export function register(): void {
  // Initialize the tracing infrastructure for this server instance.
  registerOTel({
    serviceName: "reservation-web",
  });
}

*/

// ============================================================
// 6. Manual Instrumentation with a Custom Span
// ============================================================

// This example uses the real OpenTelemetry JavaScript API.
// It requires @opentelemetry/api and an initialized trace provider.

/*

import { trace, SpanStatusCode } from "@opentelemetry/api";

type PaymentMethod = "credit-card" | "bank-transfer";

interface PaymentResult {
  status: "approved" | "declined";
}

const paymentTracer = trace.getTracer("checkout.payment");

export async function authorizePayment(
  method: PaymentMethod,
  executePayment: () => Promise<PaymentResult>,
): Promise<PaymentResult> {
  // Create a business-specific span within the current context.
  return paymentTracer.startActiveSpan(
    "payment.authorize",
    async (span) => {
      try {
        span.setAttribute("payment.method", method);

        const result = await executePayment();

        // Record the business outcome independently from
        // unexpected technical exceptions.
        span.setAttribute("payment.outcome", result.status);

        return result;
      } catch (error: unknown) {
        // Record a sanitised exception description.
        // Avoid exporting raw provider responses or credentials.
        span.recordException({
          name: "PaymentOperationError",
          message: "Payment authorization could not be completed",
        });

        span.setStatus({
          code: SpanStatusCode.ERROR,
        });

        // Preserve the original business operation behaviour.
        throw error;
      } finally {
        // Ending the span allows its complete lifecycle
        // to be processed by the configured tracing pipeline.
        span.end();
      }
    },
  );
}

*/

// ============================================================
// 7. Nested Active Spans
// ============================================================

// This example demonstrates how business operations can
// participate in a common trace through their active context.
//
// It assumes an appropriate OpenTelemetry context manager
// and tracer provider have already been configured.

/*

import { trace, SpanStatusCode } from "@opentelemetry/api";

const bookingTracer = trace.getTracer("reservation.checkout");

interface BookingOperations {
  checkInventory: () => Promise<void>;
  processPayment: () => Promise<void>;
  confirmReservation: () => Promise<void>;
}

async function traceOperation(
  name: string,
  operation: () => Promise<void>,
): Promise<void> {
  return bookingTracer.startActiveSpan(name, async (span) => {
    try {
      await operation();
    } catch (error: unknown) {
      span.setStatus({
        code: SpanStatusCode.ERROR,
      });

      throw error;
    } finally {
      span.end();
    }
  });
}

export async function completeBooking(
  operations: BookingOperations,
): Promise<void> {
  await traceOperation("checkout.process", async () => {
    // These operations become children of the active
    // checkout span when context is preserved.
    await traceOperation(
      "inventory.lookup",
      operations.checkInventory,
    );

    await traceOperation(
      "payment.process",
      operations.processPayment,
    );

    await traceOperation(
      "reservation.confirm",
      operations.confirmReservation,
    );
  });
}

*/

// ============================================================
// 8. Context Propagation Between Services
// ============================================================

// Supported HTTP instrumentation may already perform propagation.
//
// This example demonstrates explicit context injection and
// extraction for communication that is not automatically instrumented.

/*

import {
  context,
  propagation,
  trace,
  SpanKind,
} from "@opentelemetry/api";

type HeaderCarrier = Record<string, string>;

export function createTracingHeaders(): HeaderCarrier {
  const headers: HeaderCarrier = {};

  // Inject the active trace context into an outgoing carrier.
  // The configured propagator determines the resulting headers.
  propagation.inject(context.active(), headers);

  return headers;
}

const inventoryTracer = trace.getTracer("inventory.service");

export async function handleInventoryRequest(
  headers: HeaderCarrier,
  execute: () => Promise<void>,
): Promise<void> {
  // Extract the remote context from the incoming request.
  const remoteContext = propagation.extract(
    context.active(),
    headers,
  );

  // Make the extracted context active before creating the span.
  await context.with(remoteContext, () =>
    inventoryTracer.startActiveSpan(
      "inventory.lookup",
      {
        kind: SpanKind.SERVER,
      },
      async (span) => {
        try {
          await execute();
        } finally {
          span.end();
        }
      },
    ),
  );
}

*/

// ============================================================
// 9. Recording OpenTelemetry Metrics
// ============================================================

// Metrics require a configured meter provider and export pipeline.
// Initializing tracing alone does not guarantee metric collection.

/*

import { metrics } from "@opentelemetry/api";

const checkoutMeter = metrics.getMeter("checkout.operations");

// A counter records the number of completed checkouts.
const completedCheckouts = checkoutMeter.createCounter(
  "checkout.completed",
  {
    description: "Number of successfully completed checkouts",
  },
);

// A histogram records the distribution of checkout durations.
const checkoutDuration = checkoutMeter.createHistogram(
  "checkout.duration",
  {
    description: "Checkout execution duration",
    unit: "ms",
  },
);

export function recordCheckoutCompletion(
  durationMs: number,
  paymentMethod: "credit-card" | "bank-transfer",
): void {
  // Use bounded attribute values to avoid unnecessarily
  // creating high-cardinality metric time series.
  const attributes = {
    "payment.method": paymentMethod,
  };

  completedCheckouts.add(1, attributes);

  checkoutDuration.record(durationMs, attributes);
}

*/

// ============================================================
// 10. Manual SDK Initialization for Node.js
// ============================================================

// This example illustrates conditional runtime initialization.
//
// A separate instrumentation.node.ts module would contain the
// configured NodeSDK and exporters.
//
// That module and its dependencies are deliberately not created
// as part of this independent learning collection.

/*

// instrumentation.ts

export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    // Load Node-specific instrumentation only in Node.js.
    await import("./instrumentation.node");
  }
}

*/