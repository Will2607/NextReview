# Third Party Libraries in Next.js

## 1. Introduction

Modern software applications rarely implement every required functionality independently.

Instead, they frequently integrate external libraries and services to solve specialised problems.

For example, a digital banking application may integrate:

- Analytics platforms.
- Identity verification services.
- Payment providers.
- Interactive maps.
- Customer support systems.
- Fraud prevention solutions.

Using third-party integrations allows engineering teams to focus on their application's core business responsibilities rather than implementing specialised functionality from the beginning.

However, external integrations also introduce technical responsibilities.

They may increase the amount of JavaScript delivered to the browser, introduce additional network requests, create dependencies on external infrastructure and affect application security.

Consider an e-commerce application that integrates analytics, interactive product videos and a customer support widget.

If all these integrations are initialized during the initial page load, the browser may spend considerable resources processing functionality that is not immediately required.

The objective of third-party optimisation is to preserve the value of external integrations while reducing their unnecessary impact on application performance and maintainability.

Next.js provides specialised components and utilities to simplify the integration of certain popular third-party services.

## 2. What Are Third-Party Libraries?

A third-party library is a software dependency developed and maintained outside the application or organisation that consumes it.

These libraries provide functionality that can be reused rather than implemented independently.

Common examples include:

- Data visualisation libraries.
- Authentication SDKs.
- Analytics libraries.
- Payment SDKs.
- Mapping libraries.
- Video players.
- Date and time utilities.

Not every third-party library has the same execution model.

Some libraries are installed through a package manager and become part of the application's module graph.

Others are delivered as remotely hosted scripts.

Some integrations communicate with external services through HTTP APIs.

Others display externally hosted content through iframe elements.

Understanding these differences is important because each integration model has different performance, security and architectural implications.

| Integration Type | Example | Typical Execution Environment |
|---|---|---|
| Installed package | Date formatting library | Server or browser |
| External script | Payment SDK | Browser |
| External API | Inventory service | Server or browser |
| Embedded content | Interactive map | Browser |
| Server-side SDK | Payment processing library | Server |

A third-party integration should be evaluated according to its actual execution model rather than treating every external dependency as equivalent.

## 3. The Cost of Third-Party Integrations

Third-party libraries provide functionality, but they are not free from technical costs.

### Network Cost

External integrations may introduce additional requests to remote infrastructure.

These requests can involve:

- DNS resolution.
- Connection establishment.
- TLS negotiation.
- JavaScript downloads.
- API requests.
- Additional resources requested by the integration.

Each additional origin and resource can increase network complexity.

### Execution Cost

Downloaded JavaScript must be parsed, compiled and executed.

A large external integration may occupy the browser's main thread and interfere with application interactions.

### Memory Cost

Libraries may retain objects, register event listeners, maintain internal state and allocate memory.

These resources may remain allocated after the user navigates away from a feature unless appropriate cleanup mechanisms are implemented.

### Operational Cost

External providers may experience failures, introduce breaking changes or modify their service behaviour.

The application becomes dependent on components outside the organisation's direct control.

### Security and Privacy Cost

External integrations may process information about users, their interactions or the application environment.

These capabilities introduce additional security and data governance responsibilities.

The correct decision is not always to avoid third-party libraries.

Instead, developers must determine whether their business value justifies their associated technical costs.

## 4. The @next/third-parties Package

Next.js provides a separate package named:

`@next/third-parties`

This package contains specialised components and utilities designed to simplify and optimise the integration of supported third-party services.

Rather than requiring developers to manually reproduce every provider-specific script integration, the package encapsulates common integration behaviour.

This can include:

- Script loading.
- Provider initialization.
- Event dispatching.
- Embedded content configuration.
- Resource loading optimisation.

The supported Google integrations include:

- Google Tag Manager.
- Google Analytics.
- Google Maps Embed.
- YouTube Embed.

These integrations are available through the following module:

`@next/third-parties/google`

The package is separate from the core Next.js framework.

It is also experimental and remains under active development.

Its API, supported integrations and compatibility requirements may change between versions.

For a future manual integration, a compatible version of the package would need to be installed in the actual Next.js application.

For example:

```bash
npm install @next/third-parties
```

This command is provided exclusively as an educational reference.

Before installing the package in a real application, its compatibility with the application's existing Next.js and React versions should be verified.

No dependencies are installed as part of this collection.

## 5. @next/third-parties vs next/script

In the previous collection, `next/script` was introduced as a general-purpose mechanism for managing separately delivered JavaScript resources.

The `@next/third-parties` package solves a more specialised problem.

### next/script

The Script component allows developers to control how an external script is loaded.

The developer remains responsible for understanding the provider's installation requirements and implementing the remaining integration logic.

For example, integrating a payment SDK may require:

- Loading the external resource.
- Waiting for its availability.
- Initializing the provider.
- Configuring its options.
- Handling loading failures.
- Managing the provider's lifecycle.

### @next/third-parties

The package provides preconfigured integration components for supported services.

These components encapsulate parts of the provider-specific integration process.

For example, the Google Analytics component provides a specialised mechanism for loading and configuring the Google tag.

| Aspect | next/script | @next/third-parties |
|---|---|---|
| Purpose | General script management | Specialised third-party integrations |
| Supported providers | Arbitrary compatible scripts | Explicitly supported providers |
| Loading configuration | Developer-controlled | Integration-specific defaults |
| Initialization | Generally implemented by the developer | Partially encapsulated |
| Dependencies | Included in Next.js | Separate experimental package |

When a required provider is supported by `@next/third-parties`, its integration component may reduce implementation effort.

When the provider is not supported, `next/script` may be a more appropriate option.

Neither mechanism removes the need to understand the provider's security, configuration and operational requirements.

## 6. Google Tag Manager

Google Tag Manager, commonly abbreviated as GTM, is a tag management system.

Its primary responsibility is managing and coordinating tags that execute in a website or application.

A tag represents a configured piece of functionality, such as:

- Analytics tracking.
- Conversion measurement.
- Marketing instrumentation.
- Advertising-related events.

Without a tag management system, each integration may require separate implementation and configuration within the application's source code.

```text
Application
     |
     +-- Analytics Integration
     |
     +-- Conversion Tracking Integration
     |
     +-- Marketing Integration
```

Google Tag Manager introduces a centralised configuration layer.

```text
Application
     |
     v
Google Tag Manager
     |
     +-- Analytics Tag
     |
     +-- Conversion Tag
     |
     +-- Marketing Tag
```

The application can publish meaningful events while the configured GTM container determines which tags should respond to those events.

This provides separation between event generation and tag configuration.

However, GTM can also introduce additional dependencies and execution costs.

Centralising tags does not automatically reduce the amount of JavaScript executed by the browser.

Every configured tag must still be evaluated according to its necessity, performance and security implications.

## 7. GoogleTagManager Component

Next.js provides the `GoogleTagManager` component through `@next/third-parties/google`.

The component initializes a GTM container using its container identifier.

A container identifier commonly begins with:

`GTM-`

The container represents the configuration associated with a particular website or application.

The optimized Next.js integration loads the relevant tag manager scripts after hydration by default.

The component can be placed at different application levels.

### Global Integration

Placing the component in the root layout makes the integration available throughout the application's corresponding route tree.

This is appropriate when tracking requirements apply across multiple features.

### Feature-Specific Integration

Placing the component inside a particular page or layout limits the initial introduction of the integration to that feature.

This may be appropriate when tracking is relevant only to a specific business process.

However, leaving that feature does not necessarily remove previously loaded provider scripts or their side effects from the browser.

Script placement controls when the integration is introduced. It is not a complete provider lifecycle management mechanism.

## 8. The Data Layer

The data layer is a mechanism through which an application communicates information to Google Tag Manager and related Google tag integrations.

It is commonly represented by a JavaScript array named:

`dataLayer`

Consider an e-commerce application.

When a customer selects a delivery method, the application can publish an event containing relevant information.

```json
{
  "event": "delivery_method_selected",
  "delivery_method": "express"
}
```

The application does not necessarily need to know every external destination interested in this event.

Instead, the event enters the configured data layer.

```text
User Interaction
       |
       v
Application Event
       |
       v
Data Layer
       |
       v
Google Tag Manager
       |
       v
Configured Tag and Destination
```

GTM can evaluate configured triggers and variables when the event is processed.

For example, a configured trigger may respond to the `delivery_method_selected` event and activate an analytics tag.

This distinction is important.

Publishing an event to the data layer does not automatically guarantee that Google Analytics or another external service receives it.

The corresponding container must contain the appropriate triggers, variables and tags.

The data layer should also not be confused with application state management.

Its responsibility is communicating integration-related information rather than storing the authoritative business state of the application.

## 9. The sendGTMEvent Function

The `sendGTMEvent` utility provides a mechanism for publishing events through the GTM data layer.

It receives an event object containing the event name and associated properties.

For example:

```typescript
sendGTMEvent({
  event: "checkout_reviewed",
  item_count: 3,
});
```

The application supplies a meaningful event.

The configured GTM container determines how that event should be processed.

The `GoogleTagManager` component must be included within the relevant application scope for the integration to operate as intended.

The utility is normally invoked from client-side interactions or other appropriate browser execution contexts.

For example, a customer may review checkout information before continuing to payment.

The application can publish an event representing that interaction.

It should not publish a payment completion event simply because the customer selected a payment button.

Event names must reflect actual observations or confirmed business outcomes.

## 10. Google Analytics 4

Google Analytics 4, commonly abbreviated as GA4, is a platform for collecting and analysing information about user activity.

Its primary responsibility is measurement and reporting.

Examples of questions that GA4 can help investigate include:

- Which pages receive the most visits?
- Which features are commonly used?
- Which interactions occur before a conversion?
- Where do customers abandon a checkout flow?
- Which acquisition channels generate engagement?

GA4 uses an event-based measurement model.

Different user activities can be represented through events and associated parameters.

For example, an online education platform may measure:

- Course details viewed.
- Enrollment process started.
- Lesson opened.
- Learning resource downloaded.

The collected information can support product decisions and user experience improvements.

However, analytics data should not replace authoritative application records.

For example, a learning platform's database should remain the source of truth for confirmed enrollments.

Analytics provides observational information about those activities.

## 11. GoogleAnalytics Component

Next.js provides the `GoogleAnalytics` component to simplify the integration of GA4 through the Google tag.

The component requires a measurement identifier.

A GA4 measurement identifier commonly begins with:

`G-`

The component loads the original Google tag scripts after hydration by default.

It can be placed in a root layout when application-wide measurement is required.

It can also be placed within an individual page when the integration has a narrower scope.

The component simplifies script integration, but the corresponding Google Analytics property must still be configured appropriately.

The application must also account for applicable privacy requirements and user preferences.

Installing the component does not automatically establish an appropriate analytics strategy.

## 12. The sendGAEvent Function

The `sendGAEvent` utility allows applications to publish events through the configured Google Analytics integration.

Its general usage is:

```typescript
sendGAEvent("event", "checkout_reviewed", {
  item_count: 3,
});
```

The first argument identifies the Google tag command.

The second identifies the event.

The third contains event parameters.

The corresponding `GoogleAnalytics` component should be present within the appropriate application scope.

Custom events should have clear names and consistently structured properties.

For example:

| Event | Meaning |
|---|---|
| `checkout_reviewed` | The customer reviews checkout information. |
| `delivery_method_selected` | The customer selects a delivery option. |
| `order_confirmation_viewed` | The customer views an order confirmation. |

These are illustrative custom events.

GA4 also defines recommended events for common business scenarios, including e-commerce.

When implementing standard e-commerce reporting, applications should follow the recommended event names and required parameter structures rather than assuming that custom events automatically populate all standard reports.

## 13. Google Tag Manager vs Google Analytics

Google Tag Manager and Google Analytics serve different primary responsibilities.

Google Tag Manager coordinates tags and determines which integrations should respond to events.

Google Analytics collects and analyses measurement information.

Consider the following architecture:

```text
Application Event
       |
       v
Google Tag Manager
       |
       v
Google Analytics Tag
       |
       v
Google Analytics
       |
       v
Analytics Reports
```

In this architecture, the application sends events to GTM.

GTM forwards relevant information to Google Analytics according to the configured tags and triggers.

An application can also integrate Google Analytics directly.

```text
Application Event
       |
       v
Google Analytics Integration
       |
       v
Analytics Reports
```

The appropriate choice depends on the application's requirements.

| Aspect | Google Tag Manager | Google Analytics |
|---|---|---|
| Primary purpose | Managing tags | Measuring and analysing activity |
| Main configuration | GTM container | GA4 property and data stream |
| Event utility in Next.js | `sendGTMEvent` | `sendGAEvent` |
| Manages multiple integrations | Yes | Not its primary responsibility |
| Provides analytics reporting | Not its primary responsibility | Yes |

Using both integrations independently without a clear event architecture can introduce duplicate tracking.

For example, if GTM already forwards purchase events to GA4 and the application independently sends the same events directly to GA4, the resulting reports may count the same business observation more than once.

When GTM is already responsible for configuring Google Analytics, a separate direct Google Analytics integration may be unnecessary.

The integration architecture should define a clear owner for each measurement.

## 14. Page Views and Client-Side Navigation

Traditional web applications commonly navigate by requesting another HTML document.

Next.js supports client-side navigation, where the browser can display another route without performing a complete document reload.

Analytics systems must account for this behaviour.

Google Analytics can automatically measure page views associated with browser history changes when the relevant Enhanced Measurement settings are enabled.

For example:

```text
/products
     |
     v
/products/laptop
     |
     v
/checkout
```

Each client-side route transition may represent a new page observation even though the browser has not downloaded an entirely new HTML document.

The relevant GA4 configuration should be verified to ensure these observations are recorded correctly.

If an application implements manual page-view reporting while automatic page-view measurement remains active, the same navigation may be recorded multiple times.

The application should establish a consistent strategy:

- Automatic page-view measurement.
- Explicit manual page-view measurement.

Combining both without coordination can produce misleading reports.

This relates directly to the Analytics collection, where page-view reporting was introduced as a distinct measurement responsibility.

## 15. Google Maps Embed

Interactive maps can introduce substantial implementation and resource costs when their full capabilities are not required.

For example, a banking application may only need to display the geographical location of a branch.

Implementing a complete interactive mapping solution would introduce unnecessary complexity if the requirement is simply to display a known location.

The `GoogleMapsEmbed` component provides a simplified way to embed Google Maps within a Next.js application.

It supports properties such as:

- `apiKey`.
- `mode`.
- `q`.
- `width`.
- `height`.
- `loading`.
- `zoom`.

The `mode` property defines the type of map representation.

For example, the `place` mode can be used to display a particular geographical location.

The `q` property identifies the location or query associated with applicable map modes.

By default, the integration uses lazy iframe loading, allowing below-the-fold map content to be deferred by the browser.

This can reduce unnecessary competition with the application's primary resources.

### Appropriate Use Cases

Google Maps Embed is suitable for requirements such as:

- Displaying a bank branch location.
- Locating a retail store.
- Showing a healthcare facility.
- Displaying a hotel location.

### Limitations

An embedded map does not provide every capability available through a complete mapping SDK.

Applications requiring custom geographic visualisations, advanced interactions or complex spatial analysis may need another integration approach.

The Maps Embed API also requires appropriate provider configuration and an API key.

Because an embedded map exposes its API key to the browser, the key should be restricted to the permitted websites and APIs.

A browser-visible API key must not be treated as a confidential server credential.

## 16. YouTube Embed

Embedding a complete video player can introduce additional JavaScript, iframe documents, network requests and initialization work.

This is especially relevant for pages where video content is supplementary.

Consider an online learning platform containing several educational videos.

If every full video player is initialized immediately, the browser may download resources for videos that the student never watches.

The `YouTubeEmbed` component provides a lighter integration approach using `lite-youtube-embed`.

Rather than immediately introducing the complete video player, the integration presents a lightweight representation and activates the more expensive player when required.

Relevant component properties include:

| Property | Purpose |
|---|---|
| `videoid` | Identifies the YouTube video. |
| `width` | Configures the container width. |
| `height` | Configures the container height. |
| `playlabel` | Provides an accessible play button label. |
| `params` | Supplies YouTube player configuration parameters. |
| `style` | Customises the container appearance. |

This integration is useful when a video is available as part of the user experience but does not need to begin playing immediately.

Although the full player is deferred, the lightweight representation may still request thumbnails or establish connections to external infrastructure.

Consequently, a lightweight embed is not necessarily equivalent to eliminating all external network activity before interaction.

## 17. The Facade Pattern

A facade is a simplified representation of a more complex component or integration.

In the context of third-party performance optimisation, a facade can initially replace an expensive embedded resource.

Consider a video player.

Instead of immediately loading the complete player, an application can display:

- A lightweight preview.
- A descriptive title.
- A play button.

The full player is introduced only when the user interacts with the facade.

```text
Initial Page Load
        |
        v
Lightweight Video Facade
        |
        v
User Selects Play
        |
        v
Load Full Video Player
        |
        v
Video Becomes Available
```

This approach avoids loading expensive functionality for users who do not consume it.

The facade pattern can also be applied to:

- Interactive maps.
- Customer support widgets.
- Social media embeds.
- Interactive product demonstrations.

A facade should provide an appropriate accessible interaction mechanism.

A native button is generally preferable to a decorative element that cannot be operated reliably through a keyboard.

It should also preserve sufficient layout space to prevent unnecessary layout shifts when the actual integration becomes available.

## 18. Lazy Loading vs Facades

Lazy loading and facades both defer resource loading, but they use different activation conditions.

Lazy loading commonly depends on resource visibility, scheduling or another loading mechanism.

A facade ordinarily waits for explicit user interaction.

Consider two map integrations.

### Visibility-Based Lazy Loading

The map becomes eligible for loading when it approaches the visible viewport.

The user does not necessarily need to interact with it.

### Interaction-Based Facade

The application displays a lightweight representation of the map.

The complete map is introduced only after the user selects an action such as "Show interactive map".

| Aspect | Lazy Loading | Facade |
|---|---|---|
| Typical activation | Visibility or scheduling | User interaction |
| Resource may load without interaction | Yes | Not the deferred integration itself |
| Common purpose | Delay non-critical resources | Avoid loading unused functionality |
| Example | Lazy map iframe | Click-to-load map |

These strategies can be combined.

An application may use an interaction-based facade to introduce an embed that also supports its own lazy loading behaviour.

Deferring an embed does not necessarily defer every JavaScript module imported by the containing component.

Module-level code splitting may still be required for that purpose.

## 19. Integration Scope and Server Components

Not every third-party integration needs to execute in the browser.

A library that formats data or performs server-side operations may be suitable for a Server Component or a server-only module.

Keeping suitable dependencies on the server can prevent their implementation code from becoming part of the client-side JavaScript bundle.

Browser integrations such as:

- Interactive maps.
- Analytics event handlers.
- DOM-dependent widgets.
- Client-side SDK initialization.

require browser execution capabilities.

However, that does not mean the entire page or layout must become a Client Component.

A narrower client boundary can be introduced around the integration itself.

```text
Page (Server Component)
         |
         +-- Server-rendered Information
         |
         +-- Interactive Integration (Client Component)
```

This architecture allows the primary page to retain server-side responsibilities while isolating interactive third-party functionality.

The same principle was studied previously when examining Server Components, Client Components and package bundling.

## 20. Provider Coupling

Provider coupling occurs when application code becomes closely dependent on the implementation details of an external service.

Consider an e-commerce application where every business component directly invokes Google Analytics functions.

```text
Product Component -------> Google Analytics
Cart Component ----------> Google Analytics
Checkout Component ------> Google Analytics
Confirmation Component --> Google Analytics
```

Replacing the analytics provider could require modifying every participating component.

A more maintainable architecture can introduce a small provider-independent interface.

```text
Product Component ------+
Cart Component ---------+
Checkout Component -----+--> Application Analytics Interface
Confirmation Component -+                |
                                         v
                                  Provider Adapter
                                         |
                                         v
                                 External Analytics
```

Business components describe the events that occurred.

The provider adapter translates those events into the format required by the selected integration.

This separation can provide:

- Consistent event definitions.
- Reduced provider-specific logic.
- Easier testing.
- Centralised privacy-related filtering.
- Simpler provider replacement.

However, abstraction should remain proportional to the application's requirements.

A small website may only require a simple event-reporting function.

A large transactional application may benefit from a dedicated analytics integration layer.

The important distinction is that business decisions should not become unnecessarily dependent on monitoring or analytics infrastructure.

## 21. Security and Privacy

Integrating external dependencies requires understanding what those integrations can access and which information they transmit.

Important considerations include:

- Trustworthiness of the provider.
- Dependency maintenance and update practices.
- Browser permissions.
- Network destinations.
- Data collection behaviour.
- Resource access requirements.
- Applicable privacy policies.

Applications should avoid transmitting information that is unnecessary for the integration's purpose.

Examples of information that should not be included in ordinary analytics events include:

- Passwords.
- Authentication tokens.
- Credit card numbers.
- Security codes.
- Private medical information.
- Customer identification documents.

Even apparently harmless event properties should be evaluated because combining multiple observations may expose sensitive information.

Applications should also account for applicable consent requirements and user preferences.

Preventing an analytics integration from loading before permission is granted can be one part of a broader privacy architecture.

However, removing the integration component does not necessarily undo its existing browser state or previously transmitted information.

Provider-specific consent and cleanup mechanisms may still be required.

## 22. Performance Evaluation

Third-party integrations should be evaluated using measurable information rather than assumptions.

The presence of an optimisation component does not guarantee that the complete integration has a negligible performance impact.

Useful evaluation areas include:

- JavaScript transfer size.
- Number of external requests.
- Main-thread execution duration.
- Long tasks.
- Browser memory consumption.
- Impact on LCP.
- Impact on INP.
- Impact on CLS.

For example, an optimised video facade may reduce initial resource consumption.

However, activating the complete player still introduces its corresponding execution and network costs.

Similarly, Google Tag Manager may load after hydration, but a container configured with numerous expensive tags can still affect application responsiveness.

A professional evaluation should compare application behaviour before and after introducing an integration.

The decision may involve:

- Keeping the integration unchanged.
- Restricting it to particular routes.
- Deferring its initialization.
- Reducing its configuration.
- Replacing it.
- Removing it when its business value is insufficient.

## 23. Manual Next.js Integration

The accompanying `examples.tsx` file contains two categories of examples.

### Dependency-Free Examples

These examples use React and TypeScript to demonstrate:

- Provider-independent analytics interfaces.
- Controlled event reporting.
- Local analytics adapters.
- Interaction-based facades.

They do not send information to external services.

### Official Integration Examples

These examples demonstrate the actual API provided by `@next/third-parties`.

They remain commented because the learning collection does not install additional dependencies.

To integrate them into a real Next.js application in the future:

1. Install a compatible version of `@next/third-parties`.
2. Select the appropriate provider integration.
3. Configure the corresponding provider property, container or service.
4. Define the correct route and component scope.
5. Implement the appropriate event or content-loading behaviour.
6. Verify performance, security and privacy requirements.

Google Tag Manager and direct Google Analytics integration examples represent alternative measurement architectures.

They should not automatically be combined without coordinating their event responsibilities.

No external service configuration or telemetry transmission occurs automatically within this collection.

## 24. Advantages and Limitations

### Advantages

- Reduced implementation effort for supported integrations.
- Optimised resource loading behaviour.
- Integration with the Next.js component architecture.
- Convenient event-reporting utilities.
- Support for lightweight embedded content.
- Improved opportunities for feature-specific integration.

### Limitations

- The package remains experimental.
- Not every third-party provider is supported.
- External integrations still consume browser resources.
- Provider configuration remains necessary.
- API changes may introduce maintenance requirements.
- Optimised loading does not eliminate security or privacy risks.

## 25. Summary

Third-party libraries provide specialised functionality that allows engineering teams to focus on their application's principal responsibilities.

However, introducing external functionality also creates performance, security, operational and architectural costs.

Next.js provides the `@next/third-parties` package to simplify and optimise supported integrations, including Google Tag Manager, Google Analytics, Google Maps and YouTube.

Google Tag Manager manages tag execution, while Google Analytics focuses on measurement and reporting.

Lazy loading and facades allow applications to defer expensive integrations until they become relevant to the user experience.

Provider-independent interfaces can reduce architectural coupling and centralise event-reporting responsibilities.

An effective third-party integration strategy introduces only the functionality required by the application, at the appropriate time, while preserving performance, maintainability and security.