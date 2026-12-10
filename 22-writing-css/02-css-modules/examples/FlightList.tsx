/**
 * Learning objective: compose independently styled Server Components.
 *
 * FlightList owns heading, intro, grid, and the demo actions row.
 * It never reads FlightCard.module.css or BookingButton.module.css.
 * Keys are stable flight numbers, not array indexes.
 */

import { BookingButton } from "./BookingButton";
import { FlightCard } from "./FlightCard";
import styles from "./FlightList.module.css";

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

export function FlightList() {
  return (
    <section className={styles.section}>
      <h1 className={styles.title}>Published long-haul itineraries</h1>
      <p className={styles.description}>
        Fares are illustrative public figures, not live inventory. Each card
        styles itself; this list only arranges them.
      </p>
      <ul className={styles.list}>
        {PUBLISHED_FLIGHTS.map((flight) => (
          <li key={flight.flightNumber}>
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
      <div className={styles.actions}>
        <BookingButton variant="primary">Review itinerary</BookingButton>
        <BookingButton variant="secondary">Compare fares</BookingButton>
        <BookingButton variant="primary" disabled>
          Hold expired
        </BookingButton>
      </div>
    </section>
  );
}
