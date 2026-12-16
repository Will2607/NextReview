/**
 * Payment summary. Amounts arrive as integers in minor units.
 * The total is an integer sum. This component does not calculate tax,
 * does not contact a payment service, and does not implement a ledger.
 *
 * minorUnitExponent is supplied by the caller: 2 for currencies such as USD
 * and EUR, 0 for currencies such as JPY. The component does not look up an
 * ISO 4217 table. Formatting hands a decimal quantity to Intl.NumberFormat
 * for display only. That conversion is not a general financial calculation.
 *
 * Reuse requires examples/typography/typography.css to be imported from an
 * application entry point that may load global CSS. This file does not import
 * it and does not add a client boundary.
 */

export type PaymentSummaryProps = {
  locale: string;
  currency: string;
  minorUnitExponent: number;
  subtotalMinorUnits: number;
  taxesMinorUnits: number;
  feesMinorUnits: number;
  discountMinorUnits: number;
};

function formatMinorUnits(
  minorUnits: number,
  locale: string,
  currency: string,
  minorUnitExponent: number,
): string {
  const formatter = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: minorUnitExponent,
    maximumFractionDigits: minorUnitExponent,
  });

  if (minorUnitExponent === 0) {
    return formatter.format(minorUnits);
  }

  const negative = minorUnits < 0;
  const absoluteMinorUnits = Math.abs(minorUnits);
  const factor = 10 ** minorUnitExponent;
  const majorUnits = Math.trunc(absoluteMinorUnits / factor);
  const fractionUnits = absoluteMinorUnits % factor;
  const decimalText = `${majorUnits}.${fractionUnits
    .toString()
    .padStart(minorUnitExponent, "0")}`;
  const displayQuantity = Number(decimalText);

  return formatter.format(negative ? -displayQuantity : displayQuantity);
}

export function PaymentSummary({
  locale,
  currency,
  minorUnitExponent,
  subtotalMinorUnits,
  taxesMinorUnits,
  feesMinorUnits,
  discountMinorUnits,
}: PaymentSummaryProps) {
  const totalMinorUnits =
    subtotalMinorUnits + taxesMinorUnits + feesMinorUnits - discountMinorUnits;

  const rows = [
    { id: "subtotal", label: "Subtotal", amount: subtotalMinorUnits },
    { id: "taxes", label: "Taxes", amount: taxesMinorUnits },
    { id: "fees", label: "Additional fees", amount: feesMinorUnits },
    { id: "discount", label: "Discounts", amount: -discountMinorUnits },
  ];

  return (
    <section
      className="nr-type nr-payment"
      aria-labelledby="payment-summary-title"
    >
      <h2 id="payment-summary-title" className="nr-type__heading">
        Payment summary
      </h2>
      <dl className="nr-payment__list">
        {rows.map((row) => (
          <div key={row.id} className="nr-payment__row">
            <dt className="nr-type__label">{row.label}</dt>
            <dd className="nr-type__numeric">
              {formatMinorUnits(row.amount, locale, currency, minorUnitExponent)}
            </dd>
          </div>
        ))}
        <div className="nr-payment__row">
          <dt className="nr-type__label">Total</dt>
          <dd className="nr-type__numeric nr-payment__total">
            {formatMinorUnits(
              totalMinorUnits,
              locale,
              currency,
              minorUnitExponent,
            )}
          </dd>
        </div>
      </dl>
      <p className="nr-type__caption">
        Currency formatting follows the locale. Tabular figures are a font
        feature and do not change the amount.
      </p>
    </section>
  );
}
