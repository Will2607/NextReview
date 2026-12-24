"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";

// ============================================================
// 1. Critical Script in a Root Layout
// ============================================================

// This example illustrates the appropriate placement of a
// site-wide script that requires early initialization.
//
// It belongs in app/layout.tsx, not in an ordinary page.
//
// The referenced script is hypothetical and would need to
// exist in the application's public/scripts directory.
//
// No existing application layout is modified.

/*

import type { ReactNode } from "react";
import Script from "next/script";

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Script
          id="consent-manager"
          src="/scripts/consent-manager.js"
          strategy="beforeInteractive"
        />

        {children}
      </body>
    </html>
  );
}

*/

// ============================================================
// 2. External Script Configuration
// ============================================================

// Script URLs must originate from trusted application
// configuration rather than arbitrary user input.

interface ExternalScriptProps {
  src: string;
  nonce?: string;
}

// ============================================================
// 3. Loading a Payment SDK
// ============================================================

type ScriptStatus = "loading" | "loaded" | "error";

// This component can be mounted within a checkout feature.
//
// It observes script availability without implementing a
// payment provider or processing a real transaction.

export function PaymentSdkScript({
  src,
  nonce,
}: ExternalScriptProps) {
  const [status, setStatus] =
    useState<ScriptStatus>("loading");

  return (
    <>
      <Script
        id="payment-sdk"
        src={src}
        nonce={nonce}
        strategy="afterInteractive"
        onLoad={() => {
          // Record successful initial resource loading.
          console.info("[Payment SDK] Script loaded");
        }}
        onReady={() => {
          // Also handles remounting when the script
          // has already been loaded.
          setStatus("loaded");
        }}
        onError={() => {
          // Avoid exposing internal provider details
          // in the user-facing error message.
          setStatus("error");
        }}
      />

      <div aria-live="polite">
        {status === "loading" && (
          <p>Loading payment resources...</p>
        )}

        {status === "loaded" && (
          <p>Payment SDK script loaded.</p>
        )}

        {status === "error" && (
          <p role="alert">
            Payment resources could not be loaded.
            Please try again later.
          </p>
        )}
      </div>
    </>
  );

  // A successfully loaded script does not mean that
  // the payment provider has completed initialization.
  //
  // The actual payment feature must independently verify
  // SDK initialization and transaction availability.
}

// ============================================================
// 4. Low-Priority Script Loading
// ============================================================

// A customer satisfaction survey is not required by the
// initial application experience.
//
// lazyOnload allows important resources to receive priority.

export function CustomerSurveyScript({
  src,
  nonce,
}: ExternalScriptProps) {
  return (
    <Script
      id="customer-survey"
      src={src}
      nonce={nonce}
      strategy="lazyOnload"
      onLoad={() => {
        console.info("[Survey] Script loaded");
      }}
      onError={() => {
        // A non-critical survey failure should not
        // interrupt the application's main functionality.
        console.warn("[Survey] Script loading failed");
      }}
    />
  );
}

// ============================================================
// 5. Widget Initialization and Cleanup
// ============================================================

// Define the responsibilities of a widget integration
// without depending on a specific mapping provider.
//
// The initializer mounts a widget and returns a function
// responsible for releasing its resources.

type WidgetInitializer = (
  container: HTMLDivElement,
) => () => void;

interface BranchLocatorProps extends ExternalScriptProps {
  initializeWidget: WidgetInitializer;
}

// This component represents a banking branch locator.
//
// It demonstrates the distinction between script loading
// and widget lifecycle management.

export function BranchLocator({
  src,
  nonce,
  initializeWidget,
}: BranchLocatorProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const [scriptReady, setScriptReady] = useState(false);
  const [loadingFailed, setLoadingFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;

    if (!scriptReady || !container) {
      return;
    }

    // The SDK is available and the target DOM element exists.
    // Delegate the actual provider initialization.
    const cleanupWidget = initializeWidget(container);

    // Release the widget when the component unmounts
    // or its initialization requirements change.
    return cleanupWidget;
  }, [scriptReady, initializeWidget]);

  return (
    <section>
      <h2>Find a Bank Branch</h2>

      <Script
        id="branch-locator-sdk"
        src={src}
        nonce={nonce}
        strategy="afterInteractive"
        onReady={() => {
          setLoadingFailed(false);
          setScriptReady(true);
        }}
        onError={() => {
          setLoadingFailed(true);
        }}
      />

      {loadingFailed && (
        <p role="alert">
          Branch locator resources are unavailable.
        </p>
      )}

      <div
        ref={containerRef}
        aria-label="Bank branch locator"
        style={{
          minHeight: 300,
        }}
      />
    </section>
  );
}

// The consuming Client Component should supply a stable
// initializeWidget reference and implement provider-specific
// initialization error handling.
//
// Reserving space for the widget also helps prevent
// unexpected layout shifts.

// ============================================================
// 6. On-Demand Customer Support
// ============================================================

// Do not introduce the support SDK until the customer
// explicitly requests support.

export function OnDemandSupport({
  src,
  nonce,
}: ExternalScriptProps) {
  const [supportRequested, setSupportRequested] =
    useState(false);

  const [status, setStatus] =
    useState<ScriptStatus>("loading");

  return (
    <section>
      <button
        type="button"
        onClick={() => {
          setSupportRequested(true);
        }}
      >
        Contact Customer Support
      </button>

      {supportRequested && (
        <>
          <Script
            id="customer-support-sdk"
            src={src}
            nonce={nonce}
            strategy="afterInteractive"
            onReady={() => {
              setStatus("loaded");
            }}
            onError={() => {
              setStatus("error");
            }}
          />

          <div aria-live="polite">
            {status === "loading" && (
              <p>Loading customer support resources...</p>
            )}

            {status === "loaded" && (
              <p>Customer support script loaded.</p>
            )}

            {status === "error" && (
              <p role="alert">
                Customer support is temporarily unavailable.
              </p>
            )}
          </div>
        </>
      )}
    </section>
  );

  // The provider's actual chat initialization would be
  // implemented according to its integration requirements.
}

// ============================================================
// 7. Conditionally Loading Analytics
// ============================================================

interface AnalyticsScriptProps extends ExternalScriptProps {
  analyticsAllowed: boolean;
}

// Demonstrates a loading condition supplied by an
// independent consent or preference management system.

export function ConditionalAnalyticsScript({
  src,
  nonce,
  analyticsAllowed,
}: AnalyticsScriptProps) {
  if (!analyticsAllowed) {
    return null;
  }

  return (
    <Script
      id="analytics-sdk"
      src={src}
      nonce={nonce}
      strategy="afterInteractive"
      onReady={() => {
        console.info("[Analytics] Script available");
      }}
    />
  );

  // This example only controls initial script introduction.
  //
  // Returning null after a script has already loaded does
  // not automatically stop tracking or remove stored data.
  //
  // Actual consent withdrawal requires provider-specific
  // lifecycle and privacy handling.
}

// ============================================================
// 8. Inline Script
// ============================================================

// Inline scripts require a unique identifier.
//
// This example contains only fixed JavaScript content
// and does not require an external resource.

export function InlineInitializationScript({
  nonce,
}: {
  nonce?: string;
}) {
  return (
    <Script
      id="local-initialization-example"
      nonce={nonce}
      strategy="afterInteractive"
    >
      {`
        console.info(
          "[Application] Inline initialization script executed"
        );
      `}
    </Script>
  );
}

// ============================================================
// 9. Subresource Integrity
// ============================================================

interface IntegrityScriptProps extends ExternalScriptProps {
  integrity: string;
}

// The integrity value must correspond to the exact expected
// contents of the externally hosted resource.
//
// An invented or outdated integrity value will cause
// the browser to block the script.

export function VerifiedExternalScript({
  src,
  nonce,
  integrity,
}: IntegrityScriptProps) {
  return (
    <Script
      id="integrity-protected-sdk"
      src={src}
      nonce={nonce}
      integrity={integrity}
      crossOrigin="anonymous"
      strategy="afterInteractive"
      onReady={() => {
        console.info("[External SDK] Script available");
      }}
      onError={() => {
        console.error(
          "[External SDK] Script loading failed",
        );
      }}
    />
  );

  // The external host must also provide the appropriate
  // CORS response headers for cross-origin integrity checks.
}

// ============================================================
// 10. Feature-Level Layout Integration
// ============================================================

// This example illustrates how a script can be scoped to
// the checkout feature instead of being loaded globally.
//
// It belongs in a real app/checkout/layout.tsx file.
// The existing application's layout is not modified.

/*

import type { ReactNode } from "react";
import Script from "next/script";

export default function CheckoutLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <section>
      <Script
        id="checkout-provider"
        src="/scripts/checkout-provider.js"
        strategy="afterInteractive"
      />

      {children}
    </section>
  );
}

*/