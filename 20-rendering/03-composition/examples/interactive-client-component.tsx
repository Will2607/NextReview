"use client";

import { useState, type ReactNode } from "react";

const MIN_PASSENGERS = 1;
const MAX_PASSENGERS = 9;

type PassengerSelectorProps = {
  unitPrice: number;
  initialQuantity: number;
};

export function PassengerSelector({
  unitPrice,
  initialQuantity,
}: PassengerSelectorProps) {
  // Quantity is client state. unitPrice is a serializable number from
  // the server parent. This module needs "use client" for useState and clicks.
  const [quantity, setQuantity] = useState(initialQuantity);
  const total = quantity * unitPrice;

  function decrease() {
    setQuantity((previous) => Math.max(MIN_PASSENGERS, previous - 1));
  }

  function increase() {
    setQuantity((previous) => Math.min(MAX_PASSENGERS, previous + 1));
  }

  return (
    <section>
      <h3>Passengers</h3>
      <p>
        Selected passengers: {quantity}
        {" · "}
        Illustrative total: USD {total}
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

type InteractivePanelProps = {
  title: string;
  children: ReactNode;
};

export function InteractivePanel({ title, children }: InteractivePanelProps) {
  // expanded is only UI chrome. children is whatever the *consumer*
  // created—often server-produced markup. This file must not import
  // Server Components; doing so would pull them into the client graph.
  const [expanded, setExpanded] = useState(false);

  return (
    <section>
      <h3>{title}</h3>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls="interactive-panel-body"
        onClick={() => setExpanded((previous) => !previous)}
      >
        {expanded ? "Hide details" : "Show details"}
      </button>
      {/* Hiding this slot does not re-run a server child. The consumer
          already created children before this click handler existed. */}
      {expanded ? <div id="interactive-panel-body">{children}</div> : null}
    </section>
  );
}
