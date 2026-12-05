import { PassengerSelector } from "./interactive-client-component";

type InternalFlightRecord = {
  flightNumber: string;
  origin: string;
  destination: string;
  unitPrice: number;
  internalOperationalNotes: string;
};

type PublicFlightDetails = {
  flightNumber: string;
  origin: string;
  destination: string;
  unitPrice: number;
};

const INTERNAL_AE1001: InternalFlightRecord = {
  flightNumber: "AE1001",
  origin: "LIM",
  destination: "MAD",
  unitPrice: 120,
  internalOperationalNotes: "Crew rotation note — server only.",
};

export function getPublicFlightDetails(): PublicFlightDetails {
  // Explicit fields. Spreading INTERNAL_AE1001 would still copy notes
  // into a new object if we forgot to omit them.
  return {
    flightNumber: INTERNAL_AE1001.flightNumber,
    origin: INTERNAL_AE1001.origin,
    destination: INTERNAL_AE1001.destination,
    unitPrice: INTERNAL_AE1001.unitPrice,
  };
}

export function PassingPropsExample() {
  const flight = getPublicFlightDetails();

  // unitPrice and initialQuantity are JSON-like numbers. They are also
  // the only fare inputs the selector needs. Notes never become props.
  //
  // Incorrect (documentation only): a server function value is not a
  // supported Client Component prop unless it is a Server Function.
  // <PassengerSelector unitPrice={flight.unitPrice} initialQuantity={1}
  //   onIncrease={() => console.info("server closure")} />

  return (
    <section>
      <h2>Public fare transfer</h2>
      <p>
        {flight.flightNumber}: {flight.origin} to {flight.destination}
      </p>
      <PassengerSelector unitPrice={flight.unitPrice} initialQuantity={1} />
    </section>
  );
}
