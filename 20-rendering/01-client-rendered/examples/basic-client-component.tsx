"use client";

import { useState } from "react";

// "use client" is required because this module uses useState and onClick.
// The directive does not skip server HTML: the collapsed fare can still
// be prerendered, then hydrated so the button becomes interactive.

export function FareDetailsToggle() {
  // expanded is whether the extra fare rules are visible. false is
  // deterministic, so server HTML and the first client render match.
  const [expanded, setExpanded] = useState(false);

  function handleToggle() {
    // Queue a new snapshot. React re-renders this component, then commits
    // the details node and aria-expanded instead of replacing the page.
    setExpanded((previous) => !previous);
  }

  return (
    <section>
      <h2>Economy fare</h2>
      <p>USD 120 per passenger, including one standard cabin bag.</p>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls="economy-fare-details"
        onClick={handleToggle}
      >
        {expanded ? "Hide fare details" : "Show fare details"}
      </button>
      {expanded ? (
        <div id="economy-fare-details">
          <p>Free changes are allowed up to 24 hours before departure.</p>
        </div>
      ) : null}
    </section>
  );
}
