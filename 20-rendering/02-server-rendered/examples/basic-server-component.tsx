// No "use client" and no "use server". App Router files are Server
// Components by default. This module has no state, effects, or DOM events.

type Flight = {
  flightNumber: string;
  origin: string;
  destination: string;
  aircraft: string;
};

const AE1002: Flight = {
  flightNumber: "AE1002",
  origin: "LIM",
  destination: "MAD",
  aircraft: "Airbus A350-900",
};

export function FlightSummary() {
  // JSX describes the interface. React evaluates it on the server (at
  // build or request time—the *route* decides). The function body is not
  // added to the Client Component JavaScript bundle.
  const flight = AE1002;

  return (
    <section>
      <h2>Flight summary</h2>
      <dl>
        <dt>Flight number</dt>
        <dd>{flight.flightNumber}</dd>
        <dt>Origin</dt>
        <dd>{flight.origin}</dd>
        <dt>Destination</dt>
        <dd>{flight.destination}</dd>
        <dt>Aircraft</dt>
        <dd>{flight.aircraft}</dd>
      </dl>
    </section>
  );
}
