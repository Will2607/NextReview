
// ============================================================
// CUSTOM SERVER IN NEXT.JS
// Next.js 16 - React 19 - TypeScript - App Router
// ============================================================


// ============================================================
// 1. SERVER CONFIGURATION
// ============================================================

type ServerMode = "development" | "production";

interface ServerConfiguration {
  hostname: string;
  port: number;
  mode: ServerMode;
}

type ServerEnvironment = Readonly<
  Record<string, string | undefined>
>;

/*
 * Converts environment configuration into a validated
 * server configuration object.
 *
 * This function does not create or start an HTTP server.
 */

function createServerConfiguration(
  environment: ServerEnvironment,
): ServerConfiguration {
  const hostname = environment.HOST ?? "127.0.0.1";
  const rawPort = environment.PORT ?? "3000";

  // Validate the configured port before conversion.
  if (!/^\d+$/.test(rawPort)) {
    throw new Error("PORT must contain a valid integer.");
  }

  const port = Number(rawPort);

  if (
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535
  ) {
    throw new Error("PORT is outside the supported range.");
  }

  const mode = environment.NODE_ENV ?? "development";

  if (mode !== "development" && mode !== "production") {
    throw new Error("Unsupported server execution mode.");
  }

  if (hostname.trim().length === 0) {
    throw new Error("HOST must not be empty.");
  }

  return {
    hostname,
    port,
    mode,
  };
}

const simulatedServerConfiguration =
  createServerConfiguration({
    HOST: "127.0.0.1",
    PORT: "3000",
    NODE_ENV: "development",
  });

/*
 * Expected configuration:
 *
 * {
 *   hostname: "127.0.0.1",
 *   port: 3000,
 *   mode: "development"
 * }
 */


// ============================================================
// 2. REQUEST PROCESSING DECISIONS
// ============================================================

/*
 * Represents the information needed by an infrastructure-level
 * routing decision.
 *
 * This interface is deliberately independent of Node.js
 * and Next.js request objects.
 */

interface IncomingRequest {
  method: string;
  requestTarget: string;
}

type RequestDecision =
  | {
      handler: "custom-health-check";
    }
  | {
      handler: "method-not-allowed";
      allowedMethods: readonly ["GET", "HEAD"];
    }
  | {
      handler: "nextjs";
    };

/*
 * Determines whether a request should be processed by
 * the Custom Server or delegated to Next.js.
 *
 * Only the explicitly selected infrastructure endpoint
 * is intercepted.
 */

function resolveRequestHandler(
  request: IncomingRequest,
): RequestDecision {
  // Ignore query parameters when matching this endpoint.
  const [pathname] = request.requestTarget.split("?");

  if (pathname !== "/healthz") {
    return {
      handler: "nextjs",
    };
  }

  if (
    request.method !== "GET" &&
    request.method !== "HEAD"
  ) {
    return {
      handler: "method-not-allowed",
      allowedMethods: ["GET", "HEAD"],
    };
  }

  return {
    handler: "custom-health-check",
  };
}

const healthCheckDecision = resolveRequestHandler({
  method: "GET",
  requestTarget: "/healthz",
});

const invalidHealthMethodDecision =
  resolveRequestHandler({
    method: "POST",
    requestTarget: "/healthz",
  });

const paymentPageDecision = resolveRequestHandler({
  method: "GET",
  requestTarget: "/payments",
});

/*
 * Expected decisions:
 *
 * GET /healthz
 *   -> custom-health-check
 *
 * POST /healthz
 *   -> method-not-allowed
 *
 * GET /payments
 *   -> nextjs
 */


// ============================================================
// 3. PROGRAMMATIC NEXT.JS INITIALIZATION
// ============================================================

/*
 * Intended file: server.mjs
 *
 * This example assumes an existing Next.js application.
 *
 * import next from "next";
 *
 * const dev = process.env.NODE_ENV !== "production";
 *
 * const app = next({
 *   dev,
 *   hostname: "127.0.0.1",
 *   port: 3000,
 * });
 *
 * await app.prepare();
 *
 * const handle = app.getRequestHandler();
 *
 * next() creates the programmatic Next.js application.
 *
 * app.prepare() initializes the application asynchronously.
 *
 * app.getRequestHandler() provides the function used to
 * delegate HTTP requests to the framework.
 *
 * This snippet does not create an HTTP listener.
 */


// ============================================================
// 4. COMPLETE CUSTOM HTTP SERVER REFERENCE
// ============================================================

/*
 * Intended file: server.mjs
 *
 * This illustrative integration demonstrates how a Node.js
 * HTTP server can delegate requests to Next.js.
 *
 * It is intentionally commented to prevent execution.
 *
 * import { createServer } from "node:http";
 * import next from "next";
 *
 * async function startServer() {
 *   const hostname = process.env.HOST ?? "127.0.0.1";
 *   const rawPort = process.env.PORT ?? "3000";
 *   const port = Number(rawPort);
 *
 *   if (
 *     !Number.isInteger(port) ||
 *     port < 1 ||
 *     port > 65535
 *   ) {
 *     throw new Error("Invalid server port.");
 *   }
 *
 *   const dev = process.env.NODE_ENV !== "production";
 *
 *   const app = next({
 *     dev,
 *     hostname,
 *     port,
 *   });
 *
 *   // Prepare Next.js before accepting HTTP traffic.
 *   await app.prepare();
 *
 *   const handle = app.getRequestHandler();
 *
 *   async function dispatch(request, response) {
 *     const pathname =
 *       (request.url ?? "/").split("?")[0];
 *
 *     // Handle an infrastructure endpoint directly.
 *     if (pathname === "/healthz") {
 *       response.setHeader("Cache-Control", "no-store");
 *
 *       if (
 *         request.method !== "GET" &&
 *         request.method !== "HEAD"
 *       ) {
 *         response.writeHead(405, {
 *           Allow: "GET, HEAD",
 *         });
 *
 *         response.end();
 *         return;
 *       }
 *
 *       response.writeHead(200, {
 *         "Content-Type": "application/json",
 *       });
 *
 *       if (request.method === "HEAD") {
 *         response.end();
 *         return;
 *       }
 *
 *       response.end(
 *         JSON.stringify({
 *           status: "healthy",
 *         })
 *       );
 *
 *       return;
 *     }
 *
 *     // Delegate all remaining requests to Next.js.
 *     await handle(request, response);
 *   }
 *
 *   const server = createServer((request, response) => {
 *     // Node.js does not automatically handle rejected
 *     // promises returned by asynchronous request logic.
 *     void dispatch(request, response).catch(() => {
 *       if (response.writableEnded) {
 *         return;
 *       }
 *
 *       if (!response.headersSent) {
 *         response.writeHead(500, {
 *           "Content-Type": "application/json",
 *           "Cache-Control": "no-store",
 *         });
 *
 *         response.end(
 *           JSON.stringify({
 *             message: "Internal server error.",
 *           })
 *         );
 *
 *         return;
 *       }
 *
 *       // An incomplete response has already started.
 *       // Do not attempt to send a second HTTP response.
 *       response.destroy();
 *     });
 *   });
 *
 *   server.on("error", (error) => {
 *     console.error("HTTP server error:", error.message);
 *     process.exit(1);
 *   });
 *
 *   server.listen(port, hostname, () => {
 *     console.info("Custom HTTP server is listening.");
 *   });
 * }
 *
 * startServer().catch((error) => {
 *   console.error("Server initialization failed:", error);
 *   process.exit(1);
 * });
 *
 * The custom endpoint demonstrates infrastructure-level
 * request interception.
 *
 * All application routes remain the responsibility
 * of the Next.js request handler.
 *
 * A health endpoint alone would not normally justify
 * introducing a Custom Server.
 */


// ============================================================
// 5. REQUEST CORRELATION AND INSTRUMENTATION
// ============================================================

/*
 * Illustrative integration inside an existing custom server.
 *
 * import { randomUUID } from "node:crypto";
 *
 * const server = createServer((request, response) => {
 *   const requestId = randomUUID();
 *   const startedAt = performance.now();
 *
 *   // Headers must be set before Next.js begins sending
 *   // the HTTP response.
 *   response.setHeader("X-Request-Id", requestId);
 *
 *   response.once("finish", () => {
 *     const durationMs = performance.now() - startedAt;
 *
 *     console.info({
 *       requestId,
 *       method: request.method,
 *       statusCode: response.statusCode,
 *       durationMs: Math.round(durationMs),
 *     });
 *   });
 *
 *   // Use the dispatch function and error-handling policy
 *   // from the previous example.
 *   void dispatch(request, response).catch(() => {
 *     if (!response.writableEnded) {
 *       response.destroy();
 *     }
 *   });
 * });
 *
 * The response finish event indicates that the response
 * has been handed to the underlying system for transmission.
 *
 * It does not guarantee that the client has received it.
 *
 * Request bodies, authorization headers, and credentials
 * are deliberately excluded from the logging example.
 *
 * A production system may also need to record aborted
 * requests and integrate with structured telemetry.
 */


// ============================================================
// 6. LIVENESS AND READINESS
// ============================================================

/*
 * Liveness describes whether the process is operational.
 *
 * Readiness describes whether the application can
 * accept normal traffic.
 *
 * The following example models readiness independently
 * from any actual infrastructure dependencies.
 */

interface ApplicationDependencies {
  databaseAvailable: boolean;
  paymentProviderAvailable: boolean;
  initializationCompleted: boolean;
}

interface ReadinessResult {
  statusCode: 200 | 503;
  status: "ready" | "not-ready";
}

function determineReadiness(
  dependencies: ApplicationDependencies,
): ReadinessResult {
  const ready =
    dependencies.initializationCompleted &&
    dependencies.databaseAvailable &&
    dependencies.paymentProviderAvailable;

  if (!ready) {
    return {
      statusCode: 503,
      status: "not-ready",
    };
  }

  return {
    statusCode: 200,
    status: "ready",
  };
}

const readyApplication = determineReadiness({
  databaseAvailable: true,
  paymentProviderAvailable: true,
  initializationCompleted: true,
});

const unavailableApplication = determineReadiness({
  databaseAvailable: false,
  paymentProviderAvailable: true,
  initializationCompleted: true,
});

/*
 * A process may remain alive while one of its required
 * dependencies is unavailable.
 *
 * This example assumes that both dependencies are
 * mandatory for the application's normal operation.
 */


// ============================================================
// 7. GRACEFUL HTTP SERVER SHUTDOWN
// ============================================================

/*
 * Illustrative integration after an existing HTTP server
 * has been created and successfully started.
 *
 * let shuttingDown = false;
 *
 * function shutdown() {
 *   if (shuttingDown) {
 *     return;
 *   }
 *
 *   shuttingDown = true;
 *
 *   // Define a maximum HTTP shutdown waiting period.
 *   const timeout = setTimeout(() => {
 *     // Force-close remaining HTTP connections after
 *     // attempting a graceful shutdown.
 *     server.closeAllConnections();
 *     process.exit(1);
 *   }, 10000);
 *
 *   // Stop accepting new connections and allow active
 *   // HTTP requests to complete where possible.
 *   server.close((error) => {
 *     clearTimeout(timeout);
 *
 *     if (error) {
 *       process.exitCode = 1;
 *       return;
 *     }
 *
 *     // Production implementations must release remaining
 *     // application resources before process termination.
 *     process.exitCode = 0;
 *   });
 * }
 *
 * process.once("SIGTERM", shutdown);
 * process.once("SIGINT", shutdown);
 *
 * This example demonstrates bounded HTTP connection
 * shutdown rather than a complete production lifecycle.
 *
 * Database connections, Next.js resources, telemetry,
 * workers, and upgraded connections may require their
 * own cleanup mechanisms.
 *
 * The timeout represents a forced shutdown fallback.
 */


// ============================================================
// 8. CUSTOM SERVER STARTUP REFERENCE
// ============================================================

/*
 * These commands assume that a compatible custom server
 * entry point already exists in an existing application.
 *
 * Development, using Git Bash:
 *
 *   NODE_ENV=development node server.mjs
 *
 * Production, using Git Bash:
 *
 *   NODE_ENV=production node server.mjs
 *
 * The production application must already have a
 * compatible Next.js build.
 *
 * A custom server entry point is not automatically
 * compiled by the normal Next.js application compiler.
 *
 * The chosen Node.js runtime must support the entry
 * point's syntax and dependencies.
 *
 * None of these commands need to be executed for this
 * standalone learning collection.
 */


// ============================================================
// 9. MODULE EXPORTS
// ============================================================

export {
  createServerConfiguration,
  resolveRequestHandler,
  determineReadiness,
  simulatedServerConfiguration,
  healthCheckDecision,
  invalidHealthMethodDecision,
  paymentPageDecision,
  readyApplication,
  unavailableApplication,
};

export type {
  ServerMode,
  ServerConfiguration,
  ServerEnvironment,
  IncomingRequest,
  RequestDecision,
  ApplicationDependencies,
  ReadinessResult,
};
