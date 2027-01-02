
// ============================================================
// ENVIRONMENT VARIABLES IN NEXT.JS
// Next.js 16 - React 19 - TypeScript - App Router
// ============================================================


// ============================================================
// 1. ENVIRONMENT FILE EXAMPLES
// ============================================================

/*
 * Illustrative environment variables.
 *
 * These values are examples only.
 * No actual environment file is required.
 *
 * PAYMENT_API_URL=https://payments.example.com
 * PAYMENT_SECRET_KEY=example-only-not-a-secret
 * PAYMENT_TIMEOUT_MS=5000-
 *
 * APP_ENV=development
 *
 * NEXT_PUBLIC_APPLICATION_NAME=AetherAirways
 * NEXT_PUBLIC_ANALYTICS_ID=analytics-demo
 * NEXT_PUBLIC_CHECKOUT_ENABLED=true
 *
 * Values without NEXT_PUBLIC_ should remain server-side
 * unless explicitly selected for safe public exposure.
 */


// ============================================================
// 2. ENVIRONMENT CONFIGURATION CONTRACTS
// ============================================================

/*
 * Environment variables are strings when defined.
 * Missing variables are represented by undefined.
 *
 * This type allows configuration functions to receive
 * either process.env or a simulated environment object.
 */

type Environment = Readonly<
  Record<string, string | undefined>
>;

type ApplicationEnvironment =
  | "development"
  | "staging"
  | "production"
  | "test";

interface ServerConfiguration {
  environment: ApplicationEnvironment;
  paymentApiUrl: string;
  paymentSecretKey: string;
  paymentTimeoutMs: number;
}

interface PublicConfiguration {
  applicationName: string;
  analyticsId: string;
  checkoutEnabled: boolean;
}


// ============================================================
// 3. REQUIRED STRING VALIDATION
// ============================================================

/*
 * Validates that a required configuration value exists
 * and contains meaningful information.
 *
 * The error identifies the variable without revealing
 * its potentially sensitive contents.
 */

function requireEnvironmentValue(
  environment: Environment,
  key: string,
): string {
  const value = environment[key];

  if (value === undefined || value.trim().length === 0) {
    throw new Error(
      `Missing required environment variable: ${key}`,
    );
  }

  return value;
}


// ============================================================
// 4. NUMERIC ENVIRONMENT VARIABLES
// ============================================================

/*
 * Environment values must be explicitly converted
 * into their intended application types.
 *
 * This function validates positive integer configuration
 * values, such as service request timeouts.
 */

function readPositiveInteger(
  environment: Environment,
  key: string,
): number {
  const rawValue = requireEnvironmentValue(
    environment,
    key,
  ).trim();

  // Prevent values such as hexadecimal numbers,
  // decimal fractions, or scientific notation.
  if (!/^\d+$/.test(rawValue)) {
    throw new Error(
      `Environment variable must be a positive integer: ${key}`,
    );
  }

  const value = Number(rawValue);

  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new Error(
      `Environment variable is outside the supported range: ${key}`,
    );
  }

  return value;
}


// ============================================================
// 5. BOOLEAN ENVIRONMENT VARIABLES
// ============================================================

/*
 * Environment variables represent booleans as strings.
 *
 * Boolean("false") evaluates to true because the string
 * is non-empty.
 *
 * Explicit conversion prevents that behaviour from
 * producing incorrect application configuration.
 */

function readBoolean(
  environment: Environment,
  key: string,
): boolean {
  const value = requireEnvironmentValue(
    environment,
    key,
  );

  if (value === "true") {
    return true;
  }

  if (value === "false") {
    return false;
  }

  throw new Error(
    `Environment variable must be true or false: ${key}`,
  );
}


// ============================================================
// 6. URL VALIDATION
// ============================================================

/*
 * Validates service endpoints before they are consumed
 * by application services.
 *
 * This example requires HTTPS and rejects embedded credentials.
 * A real application may need additional hostname allowlists.
 */

function readHttpsUrl(
  environment: Environment,
  key: string,
): string {
  const value = requireEnvironmentValue(
    environment,
    key,
  );

  let url: URL;

  try {
    url = new URL(value);
  } catch {
    throw new Error(
      `Invalid URL in environment variable: ${key}`,
    );
  }

  if (
    url.protocol !== "https:" ||
    url.username !== "" ||
    url.password !== ""
  ) {
    throw new Error(
      `Environment variable must contain a valid HTTPS URL without credentials: ${key}`,
    );
  }

  return url.toString();
}


// ============================================================
// 7. APPLICATION ENVIRONMENT VALIDATION
// ============================================================

/*
 * APP_ENV represents the business deployment environment.
 *
 * It is independent of NODE_ENV, which controls the
 * framework's conventional execution mode.
 */

function readApplicationEnvironment(
  environment: Environment,
): ApplicationEnvironment {
  const value = requireEnvironmentValue(
    environment,
    "APP_ENV",
  );

  if (
    value === "development" ||
    value === "staging" ||
    value === "production" ||
    value === "test"
  ) {
    return value;
  }

  throw new Error(
    "Invalid application deployment environment.",
  );
}


// ============================================================
// 8. CENTRALIZED SERVER CONFIGURATION
// ============================================================

/*
 * Centralizes validation of private service configuration.
 *
 * Business modules can consume the validated result rather
 * than interpreting raw environment variables independently.
 *
 * In a real Next.js application, this function and its
 * sensitive results should remain inside server-only modules.
 */

function createServerConfiguration(
  environment: Environment,
): ServerConfiguration {
  return {
    environment: readApplicationEnvironment(
      environment,
    ),

    paymentApiUrl: readHttpsUrl(
      environment,
      "PAYMENT_API_URL",
    ),

    paymentSecretKey: requireEnvironmentValue(
      environment,
      "PAYMENT_SECRET_KEY",
    ),

    paymentTimeoutMs: readPositiveInteger(
      environment,
      "PAYMENT_TIMEOUT_MS",
    ),
  };
}


// ============================================================
// 9. CENTRALIZED PUBLIC CONFIGURATION
// ============================================================

/*
 * Only explicitly approved browser-visible information
 * belongs in the public configuration contract.
 *
 * Private server configuration is intentionally excluded.
 */

function createPublicConfiguration(
  environment: Environment,
): PublicConfiguration {
  return {
    applicationName: requireEnvironmentValue(
      environment,
      "NEXT_PUBLIC_APPLICATION_NAME",
    ),

    analyticsId: requireEnvironmentValue(
      environment,
      "NEXT_PUBLIC_ANALYTICS_ID",
    ),

    checkoutEnabled: readBoolean(
      environment,
      "NEXT_PUBLIC_CHECKOUT_ENABLED",
    ),
  };
}


// ============================================================
// 10. SIMULATED ENVIRONMENT CONFIGURATION
// ============================================================

/*
 * This object represents the configuration received
 * from an execution environment.
 *
 * It contains fictional example values.
 *
 * No real credentials are used.
 * No actual process environment is modified.
 */

const simulatedEnvironment: Environment = {
  APP_ENV: "development",

  PAYMENT_API_URL:
    "https://payments.example.com/api",

  PAYMENT_SECRET_KEY:
    "example-only-not-a-secret",

  PAYMENT_TIMEOUT_MS: "5000",

  NEXT_PUBLIC_APPLICATION_NAME:
    "AetherAirways",

  NEXT_PUBLIC_ANALYTICS_ID:
    "analytics-demo",

  NEXT_PUBLIC_CHECKOUT_ENABLED: "true",
};

const serverConfiguration = createServerConfiguration(
  simulatedEnvironment,
);

const publicConfiguration = createPublicConfiguration(
  simulatedEnvironment,
);

/*
 * Expected public configuration:
 *
 * {
 *   applicationName: "AetherAirways",
 *   analyticsId: "analytics-demo",
 *   checkoutEnabled: true
 * }
 *
 * Notice that checkoutEnabled is a boolean rather than
 * the original environment string.
 *
 * Private credentials are not included.
 */


// ============================================================
// 11. CONFIGURATION CONSUMED BY A SERVER SERVICE
// ============================================================

interface PaymentServiceSettings {
  endpoint: string;
  timeoutMs: number;
}

/*
 * This function demonstrates how a service can consume
 * selected values from centralized configuration.
 *
 * No actual HTTP request is performed.
 */

function createPaymentServiceSettings(
  configuration: ServerConfiguration,
): PaymentServiceSettings {
  return {
    endpoint: configuration.paymentApiUrl,
    timeoutMs: configuration.paymentTimeoutMs,
  };
}

const paymentServiceSettings =
  createPaymentServiceSettings(serverConfiguration);

/*
 * The service receives a validated URL and numeric timeout.
 *
 * The configuration layer handles environment-specific
 * concerns independently from the business service.
 */


// ============================================================
// 12. ACTUAL NEXT.JS SERVER CONFIGURATION
// ============================================================

/*
 * Intended file: src/config/server.ts
 *
 * Assume createServerConfiguration has been implemented
 * inside a server-only configuration validation module.
 *
 * import "server-only";
 *
 * import {
 *   createServerConfiguration,
 * } from "./server-validation";
 *
 * export function getServerConfiguration() {
 *   return createServerConfiguration(process.env);
 * }
 *
 * The server-only marker helps prevent this module from
 * accidentally becoming part of the client module graph.
 *
 * Reading process.env inside the function defers access
 * until the function is called.
 *
 * Whether the function executes during the build or at
 * runtime still depends on its execution context.
 */


// ============================================================
// 13. ACTUAL NEXT.JS PUBLIC CONFIGURATION
// ============================================================

/*
 * Intended file: src/config/public.ts
 *
 * Assume createPublicConfiguration is provided by a
 * separate, client-safe validation module.
 *
 * import {
 *   createPublicConfiguration,
 * } from "./public-validation";
 *
 * export const publicConfiguration =
 *   createPublicConfiguration({
 *     NEXT_PUBLIC_APPLICATION_NAME:
 *       process.env.NEXT_PUBLIC_APPLICATION_NAME,
 *
 *     NEXT_PUBLIC_ANALYTICS_ID:
 *       process.env.NEXT_PUBLIC_ANALYTICS_ID,
 *
 *     NEXT_PUBLIC_CHECKOUT_ENABLED:
 *       process.env.NEXT_PUBLIC_CHECKOUT_ENABLED,
 *   });
 *
 * Each public variable uses a direct property reference.
 *
 * This allows Next.js to recognize and inline the
 * environment value during production compilation.
 *
 * Passing the complete process.env object into client-side
 * configuration would not provide the same static
 * replacement behaviour.
 */


// ============================================================
// 14. SIMULATING BUILD-TIME CONFIGURATION
// ============================================================

/*
 * This example illustrates the conceptual result of
 * embedding public configuration into an artifact.
 *
 * It does not simulate the actual Next.js compiler.
 */

interface PublicBuildArtifact {
  applicationName: string;
  apiUrl: string;
}

function createPublicBuildArtifact(
  configuration: PublicBuildArtifact,
): Readonly<PublicBuildArtifact> {
  // Capture the values supplied when creating the artifact.
  return Object.freeze({
    applicationName: configuration.applicationName,
    apiUrl: configuration.apiUrl,
  });
}

const stagingArtifact = createPublicBuildArtifact({
  applicationName: "AetherAirways",
  apiUrl: "https://staging-api.example.com",
});

const productionEnvironment = {
  applicationName: "AetherAirways",
  apiUrl: "https://api.example.com",
};

/*
 * Changing the deployment configuration does not
 * modify the previously created artifact.
 *
 * stagingArtifact.apiUrl:
 *   https://staging-api.example.com
 *
 * productionEnvironment.apiUrl:
 *   https://api.example.com
 *
 * This illustrates the architectural implications
 * of build-time public configuration.
 */


// ============================================================
// 15. READING SERVER VALUES AT REQUEST TIME
// ============================================================

/*
 * Intended file: src/app/status/page.tsx
 *
 * import { connection } from "next/server";
 *
 * export default async function StatusPage() {
 *   // Defer the following rendering work until an
 *   // incoming request exists.
 *   await connection();
 *
 *   const applicationEnvironment =
 *     process.env.APP_ENV;
 *
 *   // Only an explicitly approved, non-sensitive
 *   // deployment label is rendered.
 *   return (
 *     <p>
 *       Environment: {applicationEnvironment ?? "unknown"}
 *     </p>
 *   );
 * }
 *
 * This pattern allows the relevant value to be read
 * during dynamic rendering.
 *
 * Reading the same value during static prerendering
 * could capture configuration earlier.
 */


// ============================================================
// 16. PUBLIC RUNTIME CONFIGURATION
// ============================================================

interface PublicRuntimeConfiguration {
  applicationName: string;
  supportUrl: string;
}

/*
 * Defines a public configuration contract using an explicit
 * allowlist of values.
 *
 * The complete environment object is never returned.
 */

function createPublicRuntimeConfiguration(
  environment: Environment,
): PublicRuntimeConfiguration {
  return {
    applicationName: requireEnvironmentValue(
      environment,
      "APPLICATION_DISPLAY_NAME",
    ),

    supportUrl: readHttpsUrl(
      environment,
      "SUPPORT_URL",
    ),
  };
}

const stagingRuntimeConfiguration =
  createPublicRuntimeConfiguration({
    APPLICATION_DISPLAY_NAME: "AetherAirways",
    SUPPORT_URL: "https://staging-support.example.com",
  });

const productionRuntimeConfiguration =
  createPublicRuntimeConfiguration({
    APPLICATION_DISPLAY_NAME: "AetherAirways",
    SUPPORT_URL: "https://support.example.com",
  });

/*
 * Both deployments can use identical application logic
 * while supplying different approved configuration values
 * at runtime.
 */


// ============================================================
// 17. PUBLIC RUNTIME CONFIGURATION ROUTE HANDLER
// ============================================================

/*
 * Intended file: src/app/api/config/route.ts
 *
 * Assume createPublicRuntimeConfiguration is available
 * in the application's configuration module.
 *
 * import {
 *   createPublicRuntimeConfiguration,
 * } from "@/config/runtime";
 *
 * export async function GET() {
 *   const configuration =
 *     createPublicRuntimeConfiguration(process.env);
 *
 *   return Response.json(configuration, {
 *     headers: {
 *       "Cache-Control": "no-store",
 *     },
 *   });
 * }
 *
 * The browser can request /api/config to obtain
 * approved runtime configuration.
 *
 * The response contains only the explicitly selected
 * application name and support URL.
 *
 * It never exposes private credentials or process.env
 * in its entirety.
 *
 * The cache policy is illustrative and should be adapted
 * to the application's configuration freshness requirements.
 */


// ============================================================
// 18. LOADING ENVIRONMENT VARIABLES OUTSIDE NEXT.JS
// ============================================================

/*
 * Intended file: scripts/load-environment.mjs
 *
 * This example assumes @next/env is already available
 * as a compatible dependency.
 *
 * import nextEnv from "@next/env";
 *
 * nextEnv.loadEnvConfig(
 *   process.cwd(),
 *   process.env.NODE_ENV === "development",
 * );
 *
 * The first argument identifies the application's root.
 *
 * The second argument selects development defaults when
 * the independent script is running in development mode.
 *
 * Configuration can then be read through process.env.
 *
 * This mechanism is useful for external scripts and tools.
 *
 * A normal Next.js application does not need to
 * invoke environment loading manually.
 */


// ============================================================
// 19. MODULE EXPORTS
// ============================================================

export {
  requireEnvironmentValue,
  readPositiveInteger,
  readBoolean,
  readHttpsUrl,
  readApplicationEnvironment,
  createServerConfiguration,
  createPublicConfiguration,
  createPaymentServiceSettings,
  createPublicBuildArtifact,
  createPublicRuntimeConfiguration,
  publicConfiguration,
  paymentServiceSettings,
  stagingArtifact,
  productionEnvironment,
  stagingRuntimeConfiguration,
  productionRuntimeConfiguration,
};

export type {
  Environment,
  ApplicationEnvironment,
  ServerConfiguration,
  PublicConfiguration,
  PaymentServiceSettings,
  PublicBuildArtifact,
  PublicRuntimeConfiguration,
};
