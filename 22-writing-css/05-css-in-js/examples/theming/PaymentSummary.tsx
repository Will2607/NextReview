import styled from "styled-components";

export interface PaymentSummaryProps {
  currency: string;
  baseFare: number;
  taxes: number;
  additionalServices: number;
  locale?: string;
}

interface SummaryAmounts {
  baseFare: number;
  taxes: number;
  additionalServices: number;
  total: number;
}

// Price calculation stays separate from styled presentation.
function calculateSummaryAmounts(
  baseFare: number,
  taxes: number,
  additionalServices: number,
): SummaryAmounts {
  return {
    baseFare,
    taxes,
    additionalServices,
    total: baseFare + taxes + additionalServices,
  };
}

function formatCurrency(amount: number, currency: string, locale: string): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
  }).format(amount);
}

// These styled elements read semantic theme tokens. They depend on the client-side
// AirlineThemeProvider, which supplies the theme through React context.
// theme.d.ts must be part of the TypeScript program for DefaultTheme to include this shape.
const SummaryRoot = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.md};
  max-width: 28rem;
  padding: ${({ theme }) => theme.spacing.lg};
  border: 1px solid ${({ theme }) => theme.colors.surface.border};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.surface.raised};
  color: ${({ theme }) => theme.colors.text.primary};
  font-family: ${({ theme }) => theme.typography.fontFamily};
  line-height: ${({ theme }) => theme.typography.lineHeight};
`;

const SummaryTitle = styled.h2`
  margin: 0;
  font-size: ${({ theme }) => theme.typography.fontSizeLg};
  font-weight: ${({ theme }) => theme.typography.fontWeightBold};
`;

const SummaryList = styled.dl`
  display: grid;
  grid-template-columns: 1fr auto;
  gap: ${({ theme }) => theme.spacing.sm};
  margin: 0;
`;

const SummaryTerm = styled.dt`
  margin: 0;
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const SummaryDetail = styled.dd`
  margin: 0;
  text-align: right;
`;

const TotalTerm = styled.dt`
  margin: 0;
  font-weight: ${({ theme }) => theme.typography.fontWeightBold};
`;

const TotalDetail = styled.dd`
  margin: 0;
  text-align: right;
  font-weight: ${({ theme }) => theme.typography.fontWeightBold};
  color: ${({ theme }) => theme.colors.brand.primary};
`;

const SummaryNote = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.fontSizeSm};
`;

export function PaymentSummary({
  currency,
  baseFare,
  taxes,
  additionalServices,
  locale = "en-US",
}: PaymentSummaryProps) {
  const amounts = calculateSummaryAmounts(baseFare, taxes, additionalServices);

  return (
    <SummaryRoot aria-labelledby="payment-summary-title">
      <SummaryTitle id="payment-summary-title">Payment summary</SummaryTitle>
      <SummaryList>
        <SummaryTerm>Base fare</SummaryTerm>
        <SummaryDetail>{formatCurrency(amounts.baseFare, currency, locale)}</SummaryDetail>

        <SummaryTerm>Taxes</SummaryTerm>
        <SummaryDetail>{formatCurrency(amounts.taxes, currency, locale)}</SummaryDetail>

        <SummaryTerm>Additional services</SummaryTerm>
        <SummaryDetail>
          {formatCurrency(amounts.additionalServices, currency, locale)}
        </SummaryDetail>

        <TotalTerm>Total</TotalTerm>
        <TotalDetail>{formatCurrency(amounts.total, currency, locale)}</TotalDetail>
      </SummaryList>
      <SummaryNote>
        Amounts are shown in {currency}. This summary does not process payment.
      </SummaryNote>
    </SummaryRoot>
  );
}
