/**
 * Learning objective: compose portable HTTP handling from independent
 * modules. This file is ordinary reusable logic, not a registered Next.js
 * Route Handler, and it must not export `runtime`. The same function runs
 * on Node.js 22 without deprecated Edge Runtime configuration.
 */

import {
  calculateEstimatedFare,
  validateFlightSearch,
} from "./edge-compatible-logic";
import { generateWebCorrelationId } from "./web-crypto";

const ILLUSTRATIVE_UNIT_PRICE = 120;

export function handlePortableFlightRequest(request: Request): Response {
  const correlationId = generateWebCorrelationId();
  const headers = {
    "Cache-Control": "no-store",
    "X-Correlation-Id": correlationId,
  };

  const validation = validateFlightSearch(request);
  if (!validation.ok) {
    return Response.json(
      { error: validation.message },
      { status: 400, headers }
    );
  }

  const estimatedFare = calculateEstimatedFare(
    validation.data.passengers,
    ILLUSTRATIVE_UNIT_PRICE
  );

  return Response.json(
    {
      origin: validation.data.origin,
      destination: validation.data.destination,
      passengers: validation.data.passengers,
      unitPrice: ILLUSTRATIVE_UNIT_PRICE,
      estimatedFare,
    },
    { status: 200, headers }
  );
}

// Execution: mint UUID → validate query → 400 or passengers * 120 → JSON.
// Expected: LIM/MAD/2 → 200, estimatedFare 240, X-Correlation-Id present.
// Missing or invalid query → 400 with the same header. No secrets in the body.

const invokedDirectly = process.argv.some((argument) =>
  argument.endsWith("edge-route-handler.ts")
);

if (invokedDirectly) {
  const samples = [
    "https://study.test/search?origin=LIM&destination=MAD&passengers=2",
    "https://study.test/search?origin=LIM&destination=MAD",
    "https://study.test/search?origin=LIM&destination=MAD&passengers=10",
  ];
  for (const href of samples) {
    const response = handlePortableFlightRequest(new Request(href));
    console.info(
      `${response.status} ${response.headers.get("X-Correlation-Id")} ${href}`
    );
  }
}
