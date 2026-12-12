import {
  airlineName,
  fareBadge,
  fareCategory,
  flightCard,
  flightIdentity,
  flightNumber,
  priceText,
  routeText,
} from "./FlightCard.css.ts";
import { airlineThemeClass } from "./tokens.css.ts";

export type FareCategory = "economy" | "premiumEconomy" | "business" | "firstClass";

export interface FlightCardProps {
  airline: string;
  flightNumber: string;
  origin: string;
  destination: string;
  fareCategory: FareCategory;
  priceLabel: string;
}

const fareLabels: Record<FareCategory, string> = {
  economy: "Economy",
  premiumEconomy: "Premium Economy",
  business: "Business",
  firstClass: "First Class",
};

// This component consumes generated class names and stays compatible with Server Components.
// It does not generate styles at runtime and does not need a client boundary.
export function FlightCard({
  airline,
  flightNumber: flightCode,
  origin,
  destination,
  fareCategory: selectedFare,
  priceLabel,
}: FlightCardProps) {
  const titleId = `vanilla-flight-${flightCode}-title`;

  return (
    // The theme class assigns the custom properties that the card styles read.
    <article
      className={`${airlineThemeClass} ${flightCard}`}
      aria-labelledby={titleId}
      tabIndex={0}
    >
      <div className={flightIdentity}>
        <h2 id={titleId} className={airlineName}>
          {airline}
        </h2>
        <p className={flightNumber}>Flight {flightCode}</p>
      </div>

      <p className={routeText}>
        {origin} to {destination}
      </p>

      <div>
        <p className={priceText}>{priceLabel}</p>
        <span className={`${fareBadge} ${fareCategory[selectedFare]}`}>
          {fareLabels[selectedFare]}
        </span>
      </div>
    </article>
  );
}
