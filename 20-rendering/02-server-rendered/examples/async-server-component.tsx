export type Flight = {
  id: number;
  flightNumber: string;
  origin: string;
  destination: string;
  aircraft: string;
};

const SIMULATED_FLIGHTS: ReadonlyArray<Flight> = [
  {
    id: 1,
    flightNumber: "AE1002",
    origin: "LIM",
    destination: "MAD",
    aircraft: "Airbus A350-900",
  },
];

function delay(milliseconds: number): Promise<void> {
  // Stands in for I/O latency. It is not a network or database.
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

export async function getFlight(id: number): Promise<Flight> {
  // Async because a real catalog lookup is I/O. The delay only models
  // that wait; this array is not a persistent store.
  await delay(500);
  const flight = SIMULATED_FLIGHTS.find((entry) => entry.id === id);
  if (!flight) {
    throw new Error(`Simulated catalog has no flight with id ${id}.`);
  }
  return flight;
}

export async function AsyncFlightDetails() {
  // Await during server render. React suspends this component until
  // getFlight resolves, then continues JSX. No useEffect: the browser
  // does not start this retrieval after hydration.
  const flight = await getFlight(1);

  // async/await does not force request-time rendering. A static route
  // can still prerender this output at build or regeneration time.
  return (
    <section>
      <h2>Flight {flight.flightNumber}</h2>
      <p>
        {flight.origin} to {flight.destination} on {flight.aircraft}
      </p>
    </section>
  );
}
