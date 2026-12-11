/**
 * Learning objective: the parent owns mobile-first grid layout; FlightCard
 * owns card chrome. Unprefixed grid-cols-1 is the narrow default. md: and
 * lg: add columns at viewport minima, not "mobile-only" prefixes.
 */

import { FlightCard } from "./FlightCard";

type PublishedFlight = {
  flightNumber: string;
  origin: string;
  destination: string;
  cabin: string;
  price: number;
};

const PUBLISHED_FLIGHTS: ReadonlyArray<PublishedFlight> = [
  {
    flightNumber: "AE1001",
    origin: "Lima (LIM)",
    destination: "Madrid (MAD)",
    cabin: "Economy",
    price: 840,
  },
  {
    flightNumber: "AE1002",
    origin: "London (LHR)",
    destination: "Lima (LIM)",
    cabin: "Economy",
    price: 910,
  },
  {
    flightNumber: "AE1003",
    origin: "Madrid (MAD)",
    destination: "London (LHR)",
    cabin: "Business",
    price: 1240,
  },
];

export function ResponsiveLayout() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
        Published long-haul itineraries
      </h1>
      <p className="mt-2 max-w-xl text-slate-600 dark:text-slate-300">
        One column on small viewports, two from md, three from lg. Fares are
        illustrative.
      </p>
      <ul className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {PUBLISHED_FLIGHTS.map((flight) => (
          <li key={flight.flightNumber} className="min-w-0">
            <FlightCard
              flightNumber={flight.flightNumber}
              origin={flight.origin}
              destination={flight.destination}
              cabin={flight.cabin}
              price={flight.price}
            />
          </li>
        ))}
      </ul>
    </main>
  );
}
