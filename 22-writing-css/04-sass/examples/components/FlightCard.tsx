/**
 * Presentational flight search result. Styles come from FlightCard.module.scss,
 * which Next.js treats as a CSS Module after Sass preprocessing.
 * No "use client": there is no state, event handler, or browser API.
 */

import styles from "./FlightCard.module.scss";

export type FareCategory = "economy" | "business" | "first";

export type FlightCardProps = {
  airlineName: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  fareCategory: FareCategory;
  price: number;
};

function formatUsd(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);
}

const FARE_CLASS: Record<FareCategory, string> = {
  economy: styles.economy,
  business: styles.business,
  first: styles.first,
};

export function FlightCard({
  airlineName,
  flightNumber,
  origin,
  destination,
  departureTime,
  arrivalTime,
  fareCategory,
  price,
}: FlightCardProps) {
  const fareClass = FARE_CLASS[fareCategory];

  return (
    <article className={styles.card} tabIndex={0}>
      <header className={styles.header}>
        <p className={styles.airline}>{airlineName}</p>
        <h3 className={styles.flightNumber}>{flightNumber}</h3>
      </header>
      <p className={styles.route}>
        {origin} to {destination}
      </p>
      <p className={styles.times}>
        Departs {departureTime} · Arrives {arrivalTime}
      </p>
      <p className={`${styles.fare} ${fareClass}`}>{fareCategory} fare</p>
      <p className={styles.price}>{formatUsd(price)}</p>
    </article>
  );
}
