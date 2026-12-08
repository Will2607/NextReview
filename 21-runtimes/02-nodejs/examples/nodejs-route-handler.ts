/**
 * Learning objective: Node.js crypto plus Web Request/Response in a
 * reusable handler. This file is not a Next.js route by itself and
 * must not export `runtime` (that only works in page/layout/route files).
 */

import { randomUUID } from "node:crypto";

type Flight = {
  flightNumber: string;
  origin: string;
  destination: string;
};

const PUBLISHED_FLIGHTS: ReadonlyArray<Flight> = [
  { flightNumber: "AE1001", origin: "LIM", destination: "MAD" },
  { flightNumber: "AE1002", origin: "MAD", destination: "LIM" },
];

function jsonResponse(
  body: unknown,
  status: number,
  correlationId: string
): Response {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Correlation-Id": correlationId,
    },
  });
}

export function handleNodeFlightRequest(request: Request): Response {
  // New UUID per call so repeated HTTP hits (with no-store) show new ids.
  const correlationId = randomUUID();
  const url = new URL(request.url);
  const flightNumber = url.searchParams.get("flightNumber");

  if (flightNumber === null || flightNumber.trim() === "") {
    return jsonResponse(
      { error: "Query parameter flightNumber is required." },
      400,
      correlationId
    );
  }

  const flight = PUBLISHED_FLIGHTS.find(
    (entry) => entry.flightNumber === flightNumber
  );

  if (flight === undefined) {
    return jsonResponse(
      { error: `No published flight matches ${flightNumber}.` },
      404,
      correlationId
    );
  }

  return jsonResponse(flight, 200, correlationId);
}

// Expected: AE1001 → 200 LIM-MAD; missing param → 400; AE9999 → 404;
// each response has X-Correlation-Id. Limitation: not registered until
// a route.ts imports GET. Do not put secrets or process.versions in JSON.

const invokedDirectly = process.argv.some((argument) =>
  argument.endsWith("nodejs-route-handler.ts")
);

if (invokedDirectly) {
  const samples = [
    "https://study.test/api/flights?flightNumber=AE1001",
    "https://study.test/api/flights",
    "https://study.test/api/flights?flightNumber=AE9999",
  ];
  for (const href of samples) {
    const response = handleNodeFlightRequest(new Request(href));
    console.info(
      `${response.status} ${response.headers.get("X-Correlation-Id")} ${href}`
    );
  }
}
