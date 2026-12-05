import { PassengerSelector } from "./interactive-client-component";

type Flight = {
  flightNumber: string;
  origin: string;
  destination: string;
  unitPrice: number;
};

const AE1001: Flight = {
  flightNumber: "AE1001",
  origin: "LIM",
  destination: "MAD",
  unitPrice: 120,
};

function FlightSummary({ flight }: { flight: Flight }) {
  // Public itinerary copy. No useState, so this usage stays on the server
  // even though the page also renders a Client Component.
  return (
    <section>
      <h2>
        {flight.flightNumber}: {flight.origin} to {flight.destination}
      </h2>
      <p>Published fare: USD {flight.unitPrice} per passenger.</p>
    </section>
  );
}

export function FlightCompositionPage() {
  // Default Server Component: no "use client" and no "use server".
  // Importing PassengerSelector does not convert this parent into a
  // Client Component. Only the selector hydrates for clicks.
  const flight = AE1001;

  return (
    <section>
      <h1>Flight details</h1>
      <FlightSummary flight={flight} />
      <PassengerSelector
        unitPrice={flight.unitPrice}
        initialQuantity={1}
      />
    </section>
  );
}
