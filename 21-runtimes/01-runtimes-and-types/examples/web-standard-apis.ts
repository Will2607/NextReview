/**
 * Learning objective: Request, URL, URLSearchParams, and Response.json
 * can implement a small HTTP lookup without Node.js-specific imports.
 * This function is not a registered Next.js Route Handler by itself.
 */

type Flight = {
  flightNumber: string;
  origin: string;
  destination: string;
};

const PUBLISHED_FLIGHTS: ReadonlyArray<Flight> = [
  { flightNumber: "AE1001", origin: "LIM", destination: "MAD" },
  { flightNumber: "AE1002", origin: "MAD", destination: "LIM" },
];

export function handleFlightRequest(request: Request): Response {
  // Request is the incoming HTTP call (method, URL, headers).
  const url = new URL(request.url);
  // URLSearchParams reads the query string. Missing keys yield null.
  const flightNumber = url.searchParams.get("flightNumber");

  if (flightNumber === null || flightNumber.trim() === "") {
    return Response.json(
      { error: "Query parameter flightNumber is required." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const flight = PUBLISHED_FLIGHTS.find(
    (entry) => entry.flightNumber === flightNumber
  );

  if (flight === undefined) {
    return Response.json(
      { error: `No published flight matches ${flightNumber}.` },
      { status: 404, headers: { "Cache-Control": "no-store" } }
    );
  }

  // 200 tells the caller the lookup succeeded. JSON is the body format.
  return Response.json(flight, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
}

// Execution order: parse URL, read flightNumber, reject empty input,
// search the in-memory catalog, return 404 or the flight. Environments
// that implement these Web APIs (modern Node.js, documented Edge Runtime,
// browsers) can run the function. Next.js still needs a route.ts that
// exports GET/POST. Identical JSON from two runtimes does not prove
// geographic placement. See runtime-comparison.md for integration.

const invokedDirectly = process.argv.some((argument) =>
  argument.endsWith("web-standard-apis.ts")
);

if (invokedDirectly) {
  const samples = [
    "https://study.test/api/flights?flightNumber=AE1001",
    "https://study.test/api/flights",
    "https://study.test/api/flights?flightNumber=AE9999",
  ];

  for (const href of samples) {
    const response = handleFlightRequest(new Request(href));
    console.info(`${response.status} ${href}`);
  }
}
