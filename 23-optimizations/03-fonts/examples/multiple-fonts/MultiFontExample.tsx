import type { CSSProperties } from "react";
import { primarySans, referenceMono } from "./fonts";

const articleStyle: CSSProperties = {
  fontFamily: "var(--font-primary-sans), ui-sans-serif, system-ui, sans-serif",
  lineHeight: 1.5,
};

const referenceStyle: CSSProperties = {
  fontFamily: "var(--font-reference-mono), ui-monospace, monospace",
};

/**
 * Booking reference presented with two generated font variables.
 *
 * The variable classes define custom properties on this article. They do not
 * change font-family by themselves. articleStyle and referenceStyle read those
 * properties. Inheritance then carries each computed font-family to descendants
 * that do not set their own.
 *
 * Custom property scope is the element where the variable class is applied,
 * plus descendants. A child can select the mono variable without calling a
 * font loader. Applying the variable class on a nested client widget only to
 * repeat the same definition would be unnecessary.
 */
export function MultiFontExample() {
  return (
    <article
      className={`${primarySans.variable} ${referenceMono.variable}`}
      style={articleStyle}
      aria-labelledby="reference-title"
    >
      <h2 id="reference-title">Booking reference</h2>
      <p>Passenger record for the confirmed Lisbon itinerary.</p>
      <p>
        Reference <span style={referenceStyle}>LH4K29Q</span>
      </p>
    </article>
  );
}
