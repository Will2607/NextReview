import type { Instrumentation } from "next";

// ============================================================
// 1. Server Instrumentation
// ============================================================

// Next.js invokes this function when a new server instance
// initializes, provided it is exported from instrumentation.ts.
export function register(): void {
  const runtime = process.env.NEXT_RUNTIME;

  if (runtime === "nodejs") {
    console.info("[Instrumentation]", {
      event: "server_initialized",
      runtime: "nodejs",
    });
  }

  if (runtime === "edge") {
    console.info("[Instrumentation]", {
      event: "server_initialized",
      runtime: "edge",
    });
  }

  // Runtime-specific monitoring providers could be loaded
  // conditionally inside their corresponding branches.
}

// ============================================================
// 2. Safe Error Classification
// ============================================================

// Classify an unknown error without exposing its message,
// stack trace or potentially sensitive internal properties.
function getErrorType(error: unknown): string {
  if (error instanceof TypeError) {
    return "TypeError";
  }

  if (error instanceof RangeError) {
    return "RangeError";
  }

  if (error instanceof Error) {
    return "Error";
  }

  return "UnknownError";
}

// Extract the framework error digest when available.
// Actual production reporting should follow the application's
// data filtering and privacy requirements.
function getErrorDigest(error: unknown): string | undefined {
  if (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof error.digest === "string"
  ) {
    return error.digest;
  }

  return undefined;
}

// ============================================================
// 3. Server Error Instrumentation
// ============================================================

// Use the official Next.js instrumentation callback type
// to preserve compatibility with the framework contract.
export const onRequestError: Instrumentation.onRequestError = (
  error,
  request,
  context,
) => {
  // Report the framework route pattern instead of the raw
  // request URL, which may contain sensitive parameters.
  console.error("[Server Error]", {
    timestamp: new Date().toISOString(),
    errorType: getErrorType(error),
    digest: getErrorDigest(error),
    method: request.method,
    router: context.routerKind,
    route: context.routePath,
    routeType: context.routeType,
  });

  // Request headers, payloads and raw error messages
  // are deliberately excluded from the report.
};

// ============================================================
// 4. Measuring Business Operation Performance
// ============================================================

type OperationStatus = "success" | "error";

interface OperationMeasurement {
  operation: string;
  durationMs: number;
  status: OperationStatus;
}

// Centralise performance reporting independently of
// the business operation being measured.
function reportMeasurement(
  measurement: OperationMeasurement,
): void {
  console.info("[Operation Measurement]", {
    timestamp: new Date().toISOString(),
    ...measurement,
  });
}

// This generic utility preserves the return type and behaviour
// of the asynchronous operation being instrumented.
export async function measureOperation<T>(
  operationName: string,
  operation: () => Promise<T>,
): Promise<T> {
  const startTime = performance.now();

  let status: OperationStatus = "success";

  try {
    // Execute the original operation and preserve its result.
    return await operation();
  } catch (error: unknown) {
    status = "error";

    // Instrumentation must not silently consume business errors.
    throw error;
  } finally {
    // Measure both successful and failed executions.
    const durationMs = performance.now() - startTime;

    reportMeasurement({
      operation: operationName,
      durationMs,
      status,
    });
  }
}

// ============================================================
// 5. Instrumenting a Reservation Service
// ============================================================

interface FlightAvailability {
  flightNumber: string;
  availableSeats: number;
}

// Simulated inventory operation.
// A production implementation could retrieve this information
// from a database or an external inventory service.
async function fetchFlightAvailability(): Promise<FlightAvailability> {
  return {
    flightNumber: "AX204",
    availableSeats: 18,
  };
}

export function getFlightAvailability(): Promise<FlightAvailability> {
  // The inventory operation remains independent of the
  // mechanism responsible for measuring its execution.
  return measureOperation(
    "inventory.lookup",
    fetchFlightAvailability,
  );
}

// ============================================================
// 6. Client-Side Instrumentation
// ============================================================

// This flag prevents duplicate listener registration within
// the lifetime of this particular module instance.
let clientInstrumentationInitialized = false;

export function initializeClientInstrumentation(): void {
  // Keep browser-specific execution separate from server usage.
  if (
    typeof window === "undefined" ||
    clientInstrumentationInitialized
  ) {
    return;
  }

  clientInstrumentationInitialized = true;

  // Observe uncaught browser execution errors.
  window.addEventListener("error", () => {
    console.error("[Client Error]", {
      timestamp: new Date().toISOString(),
      event: "uncaught_browser_error",
    });
  });

  // Observe unhandled Promise rejections.
  window.addEventListener("unhandledrejection", () => {
    console.error("[Client Error]", {
      timestamp: new Date().toISOString(),
      event: "unhandled_promise_rejection",
    });
  });

  // Raw browser error details are deliberately omitted
  // to avoid exposing potentially sensitive information.
  console.info("[Instrumentation]", {
    event: "client_initialized",
  });
}

// When manually integrating this function into
// instrumentation-client.ts, invoke it at module level.

// ============================================================
// 7. Router Transition Instrumentation
// ============================================================

type NavigationType = "push" | "replace" | "traverse";

type RouteCategory =
  | "home"
  | "flights"
  | "booking"
  | "checkout"
  | "other";

// Convert destination paths into safe route categories.
// Never report private booking references or query parameters.
function getRouteCategory(pathname: string): RouteCategory {
  if (pathname === "/") {
    return "home";
  }

  if (
    pathname === "/flights" ||
    pathname.startsWith("/flights/")
  ) {
    return "flights";
  }

  if (
    pathname === "/booking" ||
    pathname.startsWith("/booking/")
  ) {
    return "booking";
  }

  if (
    pathname === "/checkout" ||
    pathname.startsWith("/checkout/")
  ) {
    return "checkout";
  }

  return "other";
}

// Next.js discovers this callback when it is exported
// from instrumentation-client.ts.
export function onRouterTransitionStart(
  url: string,
  navigationType: NavigationType,
): void {
  if (typeof window === "undefined") {
    return;
  }

  // Extract only the pathname for route classification.
  const destination = new URL(url, window.location.origin);

  console.info("[Router Instrumentation]", {
    timestamp: new Date().toISOString(),
    event: "navigation_started",
    route: getRouteCategory(destination.pathname),
    navigationType,
  });

  // This event represents the beginning of navigation,
  // not its successful completion or total duration.
}