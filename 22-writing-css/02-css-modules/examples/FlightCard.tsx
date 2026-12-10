/**
 * Learning objective: bind a Server Component to its CSS Module.
 *
 * `styles` is a mapping from local identifiers (card, title) to the
 * generated class-name strings the bundler emitted. Writing className="card"
 * would target a global class and miss those generated selectors.
 * No "use client": this file has no hooks, events, or browser APIs.
 */

import styles from "./FlightCard.module.css";

export type FlightCardProps = {
  flightNumber: string;
  origin: string;
  destination: string;
  cabin: string;
  price: number;
};

function formatUsd(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);
}

export function FlightCard({
  flightNumber,
  origin,
  destination,
  cabin,
  price,
}: FlightCardProps) {
  return (
    <article className={styles.card}>
      <h3 className={styles.title}>{flightNumber}</h3>
      <p className={styles.route}>
        {origin} to {destination}
      </p>
      <p className={styles.description}>{cabin} cabin · published fare</p>
      <p className={styles.price}>{formatUsd(price)}</p>
    </article>
  );
}
