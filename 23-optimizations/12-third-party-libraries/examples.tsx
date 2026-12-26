"use client";

import { useState } from "react";
import type { ReactNode } from "react";

// ============================================================
// 1. Provider-Independent Analytics Events
// ============================================================

// Each event describes a meaningful application observation.
//
// These custom event definitions do not depend on Google
// Analytics, Google Tag Manager or another external provider.

export type AnalyticsEvent =
  | {
      name: "checkout_reviewed";
      properties: {
        item_count: number;
      };
    }
  | {
      name: "delivery_method_selected";
      properties: {
        delivery_method: "standard" | "express";
      };
    }
  | {
      name: "order_confirmation_viewed";
      properties: {
        currency: string;
      };
    };

// ============================================================
// 2. Analytics Provider Interface
// ============================================================

// Application features depend on this contract rather than
// directly invoking an external analytics SDK.

export interface AnalyticsProvider {
  track(event: AnalyticsEvent): void;
}

// ============================================================
// 3. Local Analytics Provider
// ============================================================

// This provider writes events to the local console.
//
// It does not perform network requests or transmit
// customer information to an external platform.

export const consoleAnalyticsProvider: AnalyticsProvider = {
  track(event) {
    console.info("[Analytics]", {
      event: event.name,
      ...event.properties,
    });
  },
};

// ============================================================
// 4. Centralised Analytics Reporter
// ============================================================

// The permission callback represents a decision supplied
// by the application's actual preference or consent system.
//
// This example is not a complete consent management solution.

export function createAnalyticsReporter(
  provider: AnalyticsProvider,
  isReportingAllowed: () => boolean,
): AnalyticsProvider {
  return {
    track(event) {
      if (!isReportingAllowed()) {
        return;
      }

      try {
        provider.track(event);
      } catch {
        // Analytics failures should not unnecessarily
        // interrupt the application's business operations.
        console.warn("[Analytics] Event reporting failed");
      }
    },
  };
}

// ============================================================
// 5. Application-Level Event Reporting
// ============================================================

// Business functions describe what happened rather than
// determining how the external provider receives the event.

export function reportCheckoutReviewed(
  analytics: AnalyticsProvider,
  itemCount: number,
): void {
  analytics.track({
    name: "checkout_reviewed",
    properties: {
      item_count: itemCount,
    },
  });
}

export function reportDeliveryMethodSelected(
  analytics: AnalyticsProvider,
  method: "standard" | "express",
): void {
  analytics.track({
    name: "delivery_method_selected",
    properties: {
      delivery_method: method,
    },
  });
}

export function reportOrderConfirmationViewed(
  analytics: AnalyticsProvider,
  currency: string,
): void {
  analytics.track({
    name: "order_confirmation_viewed",
    properties: {
      currency,
    },
  });

  // Viewing a confirmation page is not equivalent to
  // processing a successful purchase.
  //
  // Authoritative purchase records must originate from
  // the application's confirmed transaction system.
}

// ============================================================
// 6. Local Analytics Demonstration
// ============================================================

// Hypothetical permission decisions for educational purposes.

export function demonstrateAnalyticsIntegration(): void {
  const enabledAnalytics = createAnalyticsReporter(
    consoleAnalyticsProvider,
    () => true,
  );

  reportCheckoutReviewed(enabledAnalytics, 3);

  reportDeliveryMethodSelected(
    enabledAnalytics,
    "express",
  );

  reportOrderConfirmationViewed(
    enabledAnalytics,
    "USD",
  );

  const disabledAnalytics = createAnalyticsReporter(
    consoleAnalyticsProvider,
    () => false,
  );

  // This event is not forwarded to the provider because
  // analytics reporting is disabled for this example.
  reportCheckoutReviewed(disabledAnalytics, 2);
}

// ============================================================
// 7. Reporting a User Interaction
// ============================================================

interface DeliveryMethodSelectorProps {
  analytics: AnalyticsProvider;
}

// The component receives an analytics provider instead of
// becoming directly dependent on a specific external SDK.
//
// A consuming Client Component must supply the provider.

export function DeliveryMethodSelector({
  analytics,
}: DeliveryMethodSelectorProps) {
  const [method, setMethod] = useState<
    "standard" | "express"
  >("standard");

  return (
    <label>
      Delivery Method

      <select
        value={method}
        onChange={(event) => {
          const selectedMethod = event.currentTarget.value;

          // Validate the value before using it as
          // part of a typed business event.
          if (
            selectedMethod !== "standard" &&
            selectedMethod !== "express"
          ) {
            return;
          }

          setMethod(selectedMethod);

          reportDeliveryMethodSelected(
            analytics,
            selectedMethod,
          );
        }}
      >
        <option value="standard">
          Standard Delivery
        </option>

        <option value="express">
          Express Delivery
        </option>
      </select>
    </label>
  );
}

// ============================================================
// 8. Generic Integration Facade
// ============================================================

// This component defers mounting its embedded content
// until the user explicitly requests it.
//
// It does not independently create a separate JavaScript
// bundle or prevent work that occurs before children
// are passed to this component.

interface DeferredEmbedProps {
  title: string;
  description: string;
  buttonLabel: string;
  children: ReactNode;
  minHeight?: number;
}

export function DeferredEmbed({
  title,
  description,
  buttonLabel,
  children,
  minHeight = 300,
}: DeferredEmbedProps) {
  const [activated, setActivated] = useState(false);

  return (
    <section
      aria-label={title}
      style={{
        minHeight,
      }}
    >
      {activated ? (
        children
      ) : (
        <div>
          <h2>{title}</h2>

          <p>{description}</p>

          <button
            type="button"
            onClick={() => {
              setActivated(true);
            }}
          >
            {buttonLabel}
          </button>
        </div>
      )}
    </section>
  );
}

// ============================================================
// 9. Dependency-Free Facade Demonstration
// ============================================================

// A local placeholder illustrates deferred mounting.
// No external maps, scripts or network resources are loaded.

export function BranchLocatorFacadeExample() {
  return (
    <DeferredEmbed
      title="Find a Bank Branch"
      description="Load the branch locator when you need it."
      buttonLabel="Show Branch Locator"
      minHeight={300}
    >
      <div>
        <h3>Branch Locator</h3>

        <p>
          A real mapping integration would be mounted here.
        </p>
      </div>
    </DeferredEmbed>
  );
}

// ============================================================
// 10. Real Google Tag Manager Integration
// ============================================================

// This example belongs in an existing application's root
// layout or another appropriate integration boundary.
//
// It requires @next/third-parties and a configured GTM
// container. The identifier must be supplied by the
// consuming application.
//
// The root layout can remain a Server Component.

/*

import type { ReactNode } from "react";
import { GoogleTagManager } from "@next/third-parties/google";

interface TrackingLayoutProps {
  children: ReactNode;
  gtmId: string;
}

// Render this integration inside the appropriate real layout.
export function TrackingLayout({
  children,
  gtmId,
}: TrackingLayoutProps) {
  return (
    <>
      <GoogleTagManager gtmId={gtmId} />

      {children}
    </>
  );
}

*/

// ============================================================
// 11. Google Tag Manager Provider Adapter
// ============================================================

// This adapter translates application events into the
// format expected by the official sendGTMEvent utility.
//
// The corresponding GoogleTagManager component must
// already be included in the application.

/*

import { sendGTMEvent } from "@next/third-parties/google";

export const googleTagManagerProvider: AnalyticsProvider = {
  track(event) {
    sendGTMEvent({
      event: event.name,
      ...event.properties,
    });
  },
};

*/

// ============================================================
// 12. Real Google Analytics Integration
// ============================================================

// This example represents a direct Google Analytics
// integration.
//
// It should not be introduced independently when GTM
// already owns the same Google Analytics measurement.

/*

import { GoogleAnalytics } from "@next/third-parties/google";

interface GoogleAnalyticsIntegrationProps {
  measurementId: string;
}

export function GoogleAnalyticsIntegration({
  measurementId,
}: GoogleAnalyticsIntegrationProps) {
  return <GoogleAnalytics gaId={measurementId} />;
}

*/

// ============================================================
// 13. Google Analytics Provider Adapter
// ============================================================

// This adapter allows application features to retain the
// same event contract while using Google Analytics.
//
// A GoogleAnalytics component must be present in the
// appropriate application scope.

/*

import { sendGAEvent } from "@next/third-parties/google";

export const googleAnalyticsProvider: AnalyticsProvider = {
  track(event) {
    sendGAEvent(
      "event",
      event.name,
      event.properties,
    );
  },
};

*/

// ============================================================
// 14. Selecting a Measurement Architecture
// ============================================================

// Choose the provider associated with the application's
// configured measurement strategy.
//
// Do not forward the same observation to both providers
// when GTM already routes that event to Google Analytics.

/*

const analytics = createAnalyticsReporter(
  googleTagManagerProvider,
  () => true,
);

reportCheckoutReviewed(analytics, 3);

reportDeliveryMethodSelected(
  analytics,
  "express",
);

*/

// ============================================================
// 15. Google Maps Embed
// ============================================================

// This integration displays the location of a bank branch.
//
// The browser-visible API key must be configured with
// appropriate website and API restrictions.

/*

import { GoogleMapsEmbed } from "@next/third-parties/google";

interface BankBranchMapProps {
  apiKey: string;
  branchAddress: string;
}

export function BankBranchMap({
  apiKey,
  branchAddress,
}: BankBranchMapProps) {
  return (
    <GoogleMapsEmbed
      apiKey={apiKey}
      mode="place"
      q={branchAddress}
      width="100%"
      height={350}
      loading="lazy"
    />
  );
}

*/

// ============================================================
// 16. Interaction-Based Map Loading
// ============================================================

// Combine the official map integration with the local
// facade to prevent mounting the map until requested.
//
// The provider must be configured before this example
// can be integrated into an existing application.

/*

export function OnDemandBankBranchMap({
  apiKey,
  branchAddress,
}: BankBranchMapProps) {
  return (
    <DeferredEmbed
      title="Bank Branch Location"
      description="Open the interactive map to view this branch."
      buttonLabel="Show Interactive Map"
      minHeight={350}
    >
      <BankBranchMap
        apiKey={apiKey}
        branchAddress={branchAddress}
      />
    </DeferredEmbed>
  );
}

*/

// ============================================================
// 17. YouTube Embed
// ============================================================

// A learning platform may present supplementary training
// videos without immediately initializing full video players.
//
// The video identifier must correspond to the organisation's
// selected educational content.

/*

import { YouTubeEmbed } from "@next/third-parties/google";

interface TrainingVideoProps {
  videoId: string;
  title: string;
}

export function TrainingVideo({
  videoId,
  title,
}: TrainingVideoProps) {
  return (
    <section>
      <h2>{title}</h2>

      <YouTubeEmbed
        videoid={videoId}
        width="100%"
        height={360}
        playlabel={`Play ${title}`}
        params="controls=1"
      />
    </section>
  );
}

*/

// ============================================================
// 18. Feature-Specific Video Integration
// ============================================================

// A facade can provide an additional interaction boundary
// before introducing the third-party video embed.
//
// This is useful when the video itself is optional and
// should not introduce its initial external resources
// until the customer explicitly requests it.

/*

export function OptionalProductVideo({
  videoId,
  title,
}: TrainingVideoProps) {
  return (
    <DeferredEmbed
      title={title}
      description="View the supplementary product demonstration."
      buttonLabel="Load Product Video"
      minHeight={360}
    >
      <TrainingVideo
        videoId={videoId}
        title={title}
      />
    </DeferredEmbed>
  );
}

*/