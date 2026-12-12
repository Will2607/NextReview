/**
 * Presentational booking price summary. Totals are derived from props.
 * Currency formatting uses Intl. This is not a payment integration.
 */

import styles from "./BookingSummary.module.scss";

export type BookingSummaryProps = {
  baseFare: number;
  taxes: number;
  additionalServices: number;
  currency: string;
};

function formatMoney(amount: number, currency: string): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(amount);
}

export function BookingSummary({
  baseFare,
  taxes,
  additionalServices,
  currency,
}: BookingSummaryProps) {
  const total = baseFare + taxes + additionalServices;

  return (
    <section className={styles.summary} aria-labelledby="booking-summary-title">
      <h2 className={styles.title} id="booking-summary-title">
        Booking summary
      </h2>
      <dl className={styles.rows}>
        <div className={styles.row}>
          <dt className={styles.label}>Base fare</dt>
          <dd className={styles.value}>{formatMoney(baseFare, currency)}</dd>
        </div>
        <div className={styles.row}>
          <dt className={styles.label}>Taxes</dt>
          <dd className={styles.value}>{formatMoney(taxes, currency)}</dd>
        </div>
        <div className={styles.row}>
          <dt className={styles.label}>Additional services</dt>
          <dd className={styles.value}>
            {formatMoney(additionalServices, currency)}
          </dd>
        </div>
        <div className={`${styles.row} ${styles.total}`}>
          <dt className={styles.totalLabel}>Total</dt>
          <dd className={styles.totalValue}>{formatMoney(total, currency)}</dd>
        </div>
      </dl>
    </section>
  );
}
