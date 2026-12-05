"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

export type Currency = "USD" | "EUR";

type CurrencyContextValue = {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
};

const CurrencyContext = createContext<CurrencyContextValue | undefined>(
  undefined
);

function useCurrency(): CurrencyContextValue {
  const value = useContext(CurrencyContext);
  if (value === undefined) {
    throw new Error("useCurrency must be used within CurrencyProvider.");
  }
  return value;
}

export function CurrencyProvider({ children }: { children: ReactNode }) {
  // Shared client state. children may include server-produced elements
  // created by a Server Component parent. Wrapping them does not run
  // those implementations in the browser or convert them to Client
  // Components. Server Components cannot call useContext on this object.
  const [currency, setCurrency] = useState<Currency>("USD");

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function CurrencySelector() {
  const { currency, setCurrency } = useCurrency();

  return (
    <div>
      <p>Display currency</p>
      <button
        type="button"
        aria-pressed={currency === "USD"}
        onClick={() => setCurrency("USD")}
      >
        USD
      </button>
      <button
        type="button"
        aria-pressed={currency === "EUR"}
        onClick={() => setCurrency("EUR")}
      >
        EUR
      </button>
    </div>
  );
}

export function CurrencyPreferenceSummary() {
  const { currency } = useCurrency();

  // Label only. This lesson does not convert fares when currency changes,
  // and that click does not re-execute Server Components.
  return <p>Selected display currency: {currency}</p>;
}
