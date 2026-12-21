"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useReportWebVitals } from "next/web-vitals";

// ============================================================
// 1. Reporting Web Vitals
// ============================================================

// Derive the callback type directly from the Next.js hook
// instead of depending on internal framework types.
type WebVitalsCallback = Parameters<typeof useReportWebVitals>[0];

// Declare the callback outside the component to maintain
// a stable reference across component renders.
const reportWebVital: WebVitalsCallback = (metric) => {
  // Report only the properties required by this example.
  console.info("[Performance Analytics]", {
    id: metric.id,
    name: metric.name,
    value: metric.value,
    rating: metric.rating,
    delta: metric.delta,
    unit: metric.name === "CLS" ? "score" : "ms",
  });
};

// This component collects performance measurements without
// introducing any visible elements into the application.
export function WebVitalsReporter() {
  useReportWebVitals(reportWebVital);

  return null;
}

// ============================================================
// 2. Type-Safe Analytics Events
// ============================================================

type PaymentMethod = "credit-card" | "paypal" | "bank-transfer";

type PageCategory =
  | "home"
  | "products"
  | "checkout"
  | "other";

// Each event defines the properties that are appropriate
// for its specific business meaning.
type AnalyticsEvent =
  | {
      name: "page_view";
      properties: {
        page: PageCategory;
      };
    }
  | {
      name: "checkout_started";
      properties: {
        itemCount: number;
      };
    }
  | {
      name: "payment_method_selected";
      properties: {
        method: PaymentMethod;
      };
    }
  | {
      name: "payment_completed";
      properties: {
        currency: string;
        amount: number;
      };
    };

// ============================================================
// 3. Centralised Analytics Service
// ============================================================

// The provider interface separates application events
// from the mechanism responsible for collecting them.
interface AnalyticsProvider {
  track(event: AnalyticsEvent): void;
}

// A local provider allows the analytics architecture
// to be studied without external dependencies.
const consoleAnalyticsProvider: AnalyticsProvider = {
  track(event) {
    console.info("[Business Analytics]", event);
  },
};

// Application features depend on this service rather
// than interacting directly with a specific provider.
function trackEvent(event: AnalyticsEvent): void {
  consoleAnalyticsProvider.track(event);
}

// ============================================================
// 4. Tracking Page Views
// ============================================================

// Normalise paths into meaningful categories.
// Avoid reporting complete URLs or sensitive identifiers.
function getPageCategory(pathname: string): PageCategory {
  if (pathname === "/") {
    return "home";
  }

  if (
    pathname === "/products" ||
    pathname.startsWith("/products/")
  ) {
    return "products";
  }

  if (
    pathname === "/checkout" ||
    pathname.startsWith("/checkout/")
  ) {
    return "checkout";
  }

  return "other";
}

export function PageViewReporter() {
  const pathname = usePathname();
  const lastReportedPath = useRef<string | null>(null);

  useEffect(() => {
    // Observe pathname changes while preventing consecutive
    // duplicate reports within this mounted component.
    if (!pathname || lastReportedPath.current === pathname) {
      return;
    }

    lastReportedPath.current = pathname;

    trackEvent({
      name: "page_view",
      properties: {
        page: getPageCategory(pathname),
      },
    });
  }, [pathname]);

  return null;
}

// ============================================================
// 5. Tracking Custom Business Events
// ============================================================

export function reportCheckoutStarted(itemCount: number): void {
  trackEvent({
    name: "checkout_started",
    properties: {
      itemCount,
    },
  });
}

export function reportPaymentMethodSelected(
  method: PaymentMethod,
): void {
  trackEvent({
    name: "payment_method_selected",
    properties: {
      method,
    },
  });
}

// Demonstrates a meaningful user interaction without
// coupling the component to an external analytics SDK.
export function PaymentMethodSelector() {
  return (
    <label>
      Select a payment method

      <select
        defaultValue=""
        onChange={(event) => {
          const method = event.currentTarget.value;

          // Validate the browser-provided value before
          // passing it to the typed analytics service.
          if (
            method === "credit-card" ||
            method === "paypal" ||
            method === "bank-transfer"
          ) {
            reportPaymentMethodSelected(method);
          }
        }}
      >
        <option value="" disabled>
          Choose a payment method
        </option>

        <option value="credit-card">Credit Card</option>
        <option value="paypal">PayPal</option>
        <option value="bank-transfer">Bank Transfer</option>
      </select>
    </label>
  );
}

// ============================================================
// 6. Reporting Confirmed Business Outcomes
// ============================================================

interface PaymentConfirmation {
  status: "completed" | "failed" | "pending";
  amount: number;
  currency: string;
}

// This example assumes the confirmation originates from
// a trusted backend response, not from a button click.
//
// In production, authoritative payment analytics should
// preferably be recorded by the server.
export function reportPaymentOutcome(
  confirmation: PaymentConfirmation,
): void {
  if (confirmation.status !== "completed") {
    return;
  }

  trackEvent({
    name: "payment_completed",
    properties: {
      amount: confirmation.amount,
      currency: confirmation.currency,
    },
  });
}

// ============================================================
// 7. Calculating Conversion Rates
// ============================================================

// Counts must represent comparable users or sessions
// within the same population and reporting period.
interface ConversionFunnel {
  initialUsers: number;
  completedConversions: number;
}

export function calculateConversionRate(
  funnel: ConversionFunnel,
): number {
  const { initialUsers, completedConversions } = funnel;

  if (initialUsers <= 0) {
    return 0;
  }

  return (completedConversions / initialUsers) * 100;
}

// ============================================================
// 8. Practical Analytics Demonstration
// ============================================================

// This demonstration runs only when explicitly invoked.
export function demonstrateAnalytics(): void {
  reportCheckoutStarted(2);

  reportPaymentMethodSelected("credit-card");

  // Simulate a successful confirmation returned by a backend.
  reportPaymentOutcome({
    status: "completed",
    amount: 250,
    currency: "USD",
  });

  // Hypothetical aggregated data for a reservation platform.
  const conversionRate = calculateConversionRate({
    initialUsers: 10000,
    completedConversions: 2000,
  });

  console.info("[Conversion Rate]", `${conversionRate}%`);
}