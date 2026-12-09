/**
 * Learning objective: process HTTP information with portable Web APIs.
 *
 * Request is the incoming call. URL parses the address. URLSearchParams
 * reads `destination`. Response.json builds the outgoing body and JSON
 * Content-Type. No node:* imports: the same function can run on Node.js 22
 * without deprecated Edge Runtime configuration.
 */

type Destination = {
  code: string;
  city: string;
  airport: string;
};

const DESTINATIONS: ReadonlyArray<Destination> = [
  { code: "LIM", city: "Lima", airport: "Jorge Chávez International" },
  { code: "LHR", city: "London", airport: "Heathrow" },
  { code: "MAD", city: "Madrid", airport: "Adolfo Suárez Madrid–Barajas" },
];

export function handleDestinationRequest(request: Request): Response {
  // request.url is the full address the caller used. URL splits path and query.
  const url = new URL(request.url);
  const raw = url.searchParams.get("destination");
  const destination = raw === null ? "" : raw.trim().toUpperCase();

  if (destination.length === 0) {
    return Response.json(
      { error: "Query parameter destination is required." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const match = DESTINATIONS.find((entry) => entry.code === destination);
  if (match === undefined) {
    return Response.json(
      { error: `No published destination matches ${destination}.` },
      { status: 404, headers: { "Cache-Control": "no-store" } }
    );
  }

  // 200: validation passed and the in-memory table had a row. no-store keeps
  // educational repeats from being served by an intermediary cache.
  return Response.json(match, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
}

// Execution order: parse URL → normalize destination → 400 / 404 / 200.
// Expected: destination=LIM|LHR|MAD → 200; missing/empty → 400; XYZ → 404.
// Limitation: this is not a registered Route Handler until a route.ts wraps it.

const invokedDirectly = process.argv.some((argument) =>
  argument.endsWith("web-standard-apis.ts")
);

if (invokedDirectly) {
  const samples = [
    "https://study.test/api/destinations?destination=lim",
    "https://study.test/api/destinations?destination=LHR",
    "https://study.test/api/destinations?destination=MAD",
    "https://study.test/api/destinations",
    "https://study.test/api/destinations?destination=XYZ",
  ];
  for (const href of samples) {
    const response = handleDestinationRequest(new Request(href));
    console.info(`${response.status} ${href}`);
  }
}
