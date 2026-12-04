"use client";

import { useState } from "react";

const MIN_PASSENGERS = 1;
const MAX_PASSENGERS = 9;
const FARE_USD = 120;

export function PassengerSelector() {
  // quantity is the only stored input. Start at 1 so server HTML and
  // hydration both show one passenger before any click runs.
  const [quantity, setQuantity] = useState(MIN_PASSENGERS);

  // Derived during render: the same quantity snapshot yields the same total.
  // A second piece of state plus useEffect would duplicate this calculation.
  const totalUsd = quantity * FARE_USD;

  function decrease() {
    // previous is the latest queued value, not a stale render snapshot.
    setQuantity((previous) => Math.max(MIN_PASSENGERS, previous - 1));
  }

  function increase() {
    setQuantity((previous) => Math.min(MAX_PASSENGERS, previous + 1));
  }

  // Click runs the handler, React re-renders this function, totalUsd is
  // computed again, and only the changed text nodes are committed.

  return (
    <section>
      <h2>Passengers</h2>
      <p>
        <span>Selected passengers: {quantity}</span>
        {" · "}
        <span>Estimated total: USD {totalUsd}</span>
      </p>
      <button
        type="button"
        onClick={decrease}
        disabled={quantity <= MIN_PASSENGERS}
        aria-label="Decrease passenger quantity"
      >
        Decrease
      </button>
      <button
        type="button"
        onClick={increase}
        disabled={quantity >= MAX_PASSENGERS}
        aria-label="Increase passenger quantity"
      >
        Increase
      </button>
    </section>
  );
}
