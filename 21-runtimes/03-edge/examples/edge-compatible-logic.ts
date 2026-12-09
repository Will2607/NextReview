/**
 * Learning objective: keep validation and fare math independent of
 * infrastructure. Web Request parsing is portable; TypeScript types do
 * not validate query strings; compatible APIs do not prove a host will
 * run the rest of a dependency graph.
 */

export type FlightSearchParams = {
  origin: string;
  destination: string;
  passengers: number;
};

export type FlightSearchResult =
  | { ok: true; data: FlightSearchParams }
  | { ok: false; message: string };

function normalizeAirportCode(raw: string | null): string | null {
  if (raw === null) {
    return null;
  }
  const code = raw.trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(code)) {
    return null;
  }
  return code;
}

function parsePassengerCount(raw: string | null): number | null {
  // Only a single digit 1–9. Number("12abc") is NaN, but Number("2abc")
  // is also NaN; Number("2e1") is 20. A digit regex rejects all of those.
  if (raw === null) {
    return null;
  }
  const trimmed = raw.trim();
  if (!/^[1-9]$/.test(trimmed)) {
    return null;
  }
  return Number(trimmed);
}

export function validateFlightSearch(request: Request): FlightSearchResult {
  const url = new URL(request.url);
  const origin = normalizeAirportCode(url.searchParams.get("origin"));
  const destination = normalizeAirportCode(url.searchParams.get("destination"));
  const passengers = parsePassengerCount(url.searchParams.get("passengers"));

  if (origin === null) {
    return {
      ok: false,
      message: "origin must be a three-letter airport code.",
    };
  }
  if (destination === null) {
    return {
      ok: false,
      message: "destination must be a three-letter airport code.",
    };
  }
  if (origin === destination) {
    return {
      ok: false,
      message: "origin and destination must be different.",
    };
  }
  if (passengers === null) {
    return {
      ok: false,
      message: "passengers must be an integer from 1 to 9.",
    };
  }

  return { ok: true, data: { origin, destination, passengers } };
}

export function calculateEstimatedFare(
  passengers: number,
  unitPrice: number
): number {
  if (!Number.isInteger(passengers) || passengers < 1 || passengers > 9) {
    throw new Error("passengers must be an integer from 1 to 9.");
  }
  if (!Number.isFinite(unitPrice) || unitPrice < 0) {
    throw new Error("unitPrice must be a finite number of 0 or more.");
  }
  // Illustrative only: one public unit price times passenger count.
  return passengers * unitPrice;
}

// Expected: LIM/MAD/2 is ok; LIM/LIM, missing origin, passengers=10 or
// 12abc fail. Limitation: this module is not a Next.js Route Handler.

const invokedDirectly = process.argv.some((argument) =>
  argument.endsWith("edge-compatible-logic.ts")
);

if (invokedDirectly) {
  const samples = [
    "https://study.test/search?origin=lim&destination=MAD&passengers=2",
    "https://study.test/search?origin=LIM&destination=LIM&passengers=2",
    "https://study.test/search?origin=LIM&destination=MAD&passengers=12abc",
  ];
  for (const href of samples) {
    const result = validateFlightSearch(new Request(href));
    console.info(`${result.ok ? "ok" : result.message} ${href}`);
  }
}
