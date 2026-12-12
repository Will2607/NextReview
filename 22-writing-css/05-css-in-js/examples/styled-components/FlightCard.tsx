"use client";

// This example deliberately uses the Client Component SSR integration path.
// The registry can collect these styles while the Client Component renders on the server.
// Styled Components does not universally require a client boundary. From v6.3 onward,
// styled modules can also render in Server Components without "use client" solely for styling.

import styled from "styled-components";

export type FlightAvailability = "available" | "limited" | "soldOut";

export interface FlightCardProps {
  airline: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  priceLabel: string;
  availability: FlightAvailability;
  isSelected?: boolean;
}

interface FlightCardStyleProps {
  $isAvailable: boolean;
  $isSelected: boolean;
}

interface AvailabilityStyleProps {
  $availability: FlightAvailability;
}

const availabilityLabels: Record<FlightAvailability, string> = {
  available: "Available",
  limited: "Limited availability",
  soldOut: "Sold out",
};

const availabilityColors: Record<FlightAvailability, string> = {
  available: "#0f6b3c",
  limited: "#8a5a00",
  soldOut: "#8a1c1c",
};

// Styled components stay at module scope so each declaration keeps one component identity.
const FlightCardRoot = styled.article<FlightCardStyleProps>`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1rem;
  border: 2px solid ${({ $isSelected }) => ($isSelected ? "#1d4ed8" : "#d5dde7")};
  border-radius: 0.75rem;
  background: #ffffff;
  color: #1f2a37;
  opacity: ${({ $isAvailable }) => ($isAvailable ? 1 : 0.72)};

  @media (min-width: 48rem) {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
`;

const FlightIdentity = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

const AirlineName = styled.h2`
  margin: 0;
  font-size: 1.125rem;
`;

const FlightNumber = styled.p`
  margin: 0;
  color: #4b5b6b;
`;

const RouteGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;

  @media (min-width: 48rem) {
    flex-direction: row;
    gap: 1.5rem;
    align-items: center;
  }
`;

const RouteText = styled.p`
  margin: 0;
  font-weight: 600;
`;

const TimeText = styled.p`
  margin: 0;
`;

const DurationText = styled.p`
  margin: 0;
  color: #4b5b6b;
`;

const PriceText = styled.p`
  margin: 0;
  font-size: 1.25rem;
  font-weight: 700;
`;

const AvailabilityText = styled.p<AvailabilityStyleProps>`
  margin: 0;
  font-weight: 600;
  color: ${({ $availability }) => availabilityColors[$availability]};
`;

export function FlightCard({
  airline,
  flightNumber,
  origin,
  destination,
  departureTime,
  arrivalTime,
  duration,
  priceLabel,
  availability,
  isSelected = false,
}: FlightCardProps) {
  const isAvailable = availability !== "soldOut";
  const titleId = `flight-${flightNumber}-title`;

  return (
    <FlightCardRoot
      $isAvailable={isAvailable}
      $isSelected={isSelected}
      aria-labelledby={titleId}
    >
      <FlightIdentity>
        <AirlineName id={titleId}>{airline}</AirlineName>
        <FlightNumber>Flight {flightNumber}</FlightNumber>
      </FlightIdentity>

      <RouteGroup>
        <RouteText>
          {origin} to {destination}
        </RouteText>
        <TimeText>
          Departs {departureTime}, arrives {arrivalTime}
        </TimeText>
        <DurationText>Duration {duration}</DurationText>
      </RouteGroup>

      <div>
        <PriceText>{priceLabel}</PriceText>
        {/* Transient props keep styling values off the DOM. The visible text carries the status. */}
        <AvailabilityText $availability={availability}>
          {availabilityLabels[availability]}
          {isSelected ? " · Selected" : ""}
        </AvailabilityText>
      </div>
    </FlightCardRoot>
  );
}
