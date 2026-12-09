/**
 * Learning objective: one React tree, many elements, shared global CSS.
 *
 * This Server Component has no "use client" directive and no browser APIs.
 * It does not import stylesheets; its consumer (a layout or page that
 * already loaded the lesson CSS) must do that. Class names are study-
 * prefixed so they match globals.css and responsive-styles.css.
 */

export function GlobalStylesExample() {
  return (
    <main className="study-container">
      <h1 className="study-page-heading">Published Lima departures</h1>
      <p className="study-lede">
        Review public itineraries before opening a booking form. Prices and
        seats are illustrative and are not live inventory.
      </p>

      <section className="study-flight-grid" aria-label="Published flights">
        <article className="study-flight-card">
          <h2 className="study-flight-card-title">AE1001</h2>
          <p className="study-flight-card-meta">Lima (LIM) to Madrid (MAD)</p>
          <p className="study-status">On time · public schedule</p>
        </article>
        <article className="study-flight-card">
          <h2 className="study-flight-card-title">AE1002</h2>
          <p className="study-flight-card-meta">London (LHR) to Lima (LIM)</p>
          <p className="study-status">Boarding soon · public schedule</p>
        </article>
      </section>

      <form className="study-booking-form">
        <div className="study-field">
          <label className="study-label" htmlFor="study-passengers">
            Passengers
          </label>
          <input
            className="study-input"
            id="study-passengers"
            name="passengers"
            type="number"
            min={1}
            max={9}
            defaultValue={1}
          />
        </div>
        <div className="study-field">
          <label className="study-label" htmlFor="study-cabin">
            Cabin
          </label>
          <select className="study-select" id="study-cabin" name="cabin" defaultValue="economy">
            <option value="economy">Economy</option>
            <option value="business">Business</option>
          </select>
        </div>
        <button className="study-button" type="button">
          Review itinerary
        </button>
      </form>

      <p>
        Baggage allowances are published in the{" "}
        <a className="study-link" href="https://example.test/baggage">
          public baggage guide
        </a>
        .
      </p>

      <section className="study-theme" data-theme="dark">
        <h2 className="study-theme-heading">Dark-theme preview</h2>
        <article className="study-flight-card">
          <h3 className="study-flight-card-title">AE1001</h3>
          <p className="study-flight-card-meta">
            Same card classes. Semantic tokens inherit from the dark theme
            boundary, so surface, text, and status colors change together.
          </p>
          <p className="study-status">On time · public schedule</p>
        </article>
      </section>
    </main>
  );
}
