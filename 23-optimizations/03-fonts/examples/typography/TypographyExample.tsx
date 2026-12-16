/**
 * Administration overview using typography roles.
 *
 * Import examples/typography/typography.css from the application entry point
 * that is allowed to load global CSS, such as the root layout. This component
 * does not import the stylesheet and does not modify an existing layout.
 *
 * Headings, labels, and identifiers are semantic elements. The classes change
 * presentation. They do not replace the heading levels or the description list.
 */

export function TypographyExample() {
  return (
    <section className="nr-type" aria-labelledby="operations-title">
      <h1 id="operations-title" className="nr-type__heading">
        Operations console
      </h1>
      <h2 className="nr-type__subheading">Today&apos;s settlement batch</h2>
      <p className="nr-type__body">
        Review outstanding settlement records before the afternoon cutoff.
        Amounts stay in the numeric role so columns keep a stable width.
      </p>
      <p className="nr-type__label">Batch status</p>
      <p className="nr-type__caption">Updated by the settlement service at 14:10 UTC.</p>
      <p className="nr-type__technical">batch_7F3A91</p>
      <p className="nr-type__numeric">1,284.00 USD</p>
    </section>
  );
}
