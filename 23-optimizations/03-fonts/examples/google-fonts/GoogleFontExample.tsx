import { applicationSans } from "./fonts";

/**
 * Presentational booking summary.
 *
 * applicationSans.className is a generated class string. A Server Component
 * can render it. The browser loads and paints the font after the HTML arrives.
 * A Client Component boundary is not required to apply the class.
 *
 * The variable exported beside className is for stylesheets. This component
 * uses className so the family is applied directly to the article.
 */
export function GoogleFontExample() {
  return (
    <article className={applicationSans.className} aria-labelledby="booking-font-title">
      <h2 id="booking-font-title">Lisbon itinerary</h2>
      <p>Economy fare, one adult, outbound on Tuesday morning.</p>
      <p>Review the passenger name and the total before payment.</p>
    </article>
  );
}
