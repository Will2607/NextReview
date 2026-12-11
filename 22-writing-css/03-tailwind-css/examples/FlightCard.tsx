/**
 * Learning objective: describe a flight card with Tailwind utilities in a
 * Server Component. Groups of classes stand in for stylesheet rules; the
 * browser still applies ordinary CSS. No "use client" is required.
 */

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
    <article
      className="flex flex-col gap-2 rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900"
    >
      {/* Typography: title remains readable in light and dark schemes. */}
      <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
        {flightNumber}
      </h3>
      <p className="text-sm text-slate-600 dark:text-slate-300">
        {origin} to {destination}
      </p>
      <p className="text-sm text-slate-500 dark:text-slate-400">
        {cabin} cabin · published fare
      </p>
      {/* Price alignment: stacked on narrow cards, end-aligned from md. */}
      <p className="text-base font-bold text-slate-900 md:self-end dark:text-slate-100">
        {formatUsd(price)}
      </p>
    </article>
  );
}
