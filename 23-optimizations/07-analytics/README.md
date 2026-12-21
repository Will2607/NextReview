# Analytics in Next.js

## 1. Introduction

Optimizing an application without measuring its behaviour makes it difficult to determine whether technical improvements are actually benefiting users.

An application may perform well on a developer's computer but behave differently in production because users have different devices, browsers, network conditions and geographical locations.

Additionally, good technical performance does not necessarily guarantee good business results.

For example, an e-commerce application may load quickly but still experience a high checkout abandonment rate.

Analytics helps teams understand both situations by collecting and analysing information about how an application performs and how users interact with it.

Instead of relying exclusively on assumptions, engineering and product teams can make decisions based on measurable evidence.

## 2. Types of Analytics

Analytics can be divided into two major areas.

### Web Analytics

Web Analytics focuses on understanding user behaviour within an application.

It helps answer questions such as:

- Which pages receive the most visitors?
- Which features are frequently used?
- How many users complete the checkout process?
- At which stage do users abandon a reservation?
- Which devices are users accessing the application from?

This information is particularly useful for product management, business analysis and user experience improvements.

### Performance Analytics

Performance Analytics focuses on understanding the technical experience of users.

It helps answer questions such as:

- How quickly does the main content become visible?
- How responsive is the application during interactions?
- Does the interface unexpectedly change its layout?
- Are mobile users experiencing worse performance than desktop users?
- Did a recent deployment introduce a performance regression?

This information helps engineering teams identify bottlenecks and evaluate optimisation strategies.

### Comparison

| Aspect | Web Analytics | Performance Analytics |
|---|---|---|
| Primary focus | User behaviour | Technical performance |
| Typical data | Visits, events and conversions | Loading times and responsiveness |
| Main objective | Improve product outcomes | Improve user experience |
| Common consumers | Product and business teams | Engineering teams |

Both areas complement each other.

For example, a high checkout abandonment rate may indicate a usability problem, a technical performance problem or another business-related issue.

Combining both types of analytics helps teams investigate these possibilities.

However, correlation does not automatically establish causation.

## 3. Page Views

A page view represents an occasion when a user visits or navigates to a page.

Consider the following airline reservation journey:

Home
  |
  v
Flight Search
  |
  v
Flight Selection
  |
  v
Passenger Information
  |
  v
Payment

Each page visited represents an opportunity to record navigation activity.

In traditional web applications, navigation usually requests a new HTML document. In Next.js, client-side navigation can change the displayed route without reloading the entire document.

Consequently, an analytics implementation must account for both initial page loads and subsequent client-side navigation.

In the App Router, a custom page-view reporting component can observe pathname changes through the `usePathname` hook.

A provider with Next.js route integration can handle this behaviour automatically.

Page views help identify popular pages and navigation patterns. However, they do not explain every action performed within a page.

For that purpose, applications use custom events.

## 4. Custom Events

A custom event represents a meaningful action or occurrence inside an application.

Unlike page views, custom events describe specific interactions or business outcomes.

Consider an e-commerce application.

Several actions may occur without navigating to another route:

- Adding a product to the shopping cart.
- Applying a promotional code.
- Selecting a delivery method.
- Choosing a payment method.
- Completing a purchase.

Each action can be represented by an analytics event.

A well-designed event generally includes:

- A descriptive event name.
- Relevant and non-sensitive properties.
- A clearly defined meaning.

For example:

| Event | Description |
|---|---|
| `checkout_started` | The user starts the checkout process. |
| `payment_method_selected` | The user selects a payment method. |
| `payment_completed` | A payment has been successfully confirmed. |
| `payment_failed` | A payment attempt has failed. |

Event names should have consistent naming conventions and clearly represent what occurred.

It is also important to distinguish between user intentions and confirmed business outcomes.

Clicking a payment button does not mean that a payment has been completed.

A successful payment event should represent a confirmed result from the payment system rather than an assumption made by the interface.

## 5. Conversion Funnels

A conversion funnel represents a sequence of steps that users complete to achieve a particular objective.

For an airline reservation platform, the objective might be completing a booking.

Consider the following hypothetical results:

Flight searches:         10,000 users
          |
          v
Flight selections:       5,000 users
          |
          v
Checkout started:        3,000 users
          |
          v
Payments completed:      2,000 users

The final conversion rate is calculated as:

Conversion Rate = (Completed Conversions / Initial Users) * 100

In this example:

Conversion Rate = (2,000 / 10,000) * 100

Conversion Rate = 20%

The largest proportional drop occurs between flight searches and flight selections.

This information allows teams to focus their investigations on a particular stage.

Possible explanations include:

- Uncompetitive prices.
- Unavailable flights.
- Slow search results.
- Confusing fare comparison interfaces.
- Users who are researching rather than purchasing.

Analytics identifies where a problem may exist, but additional investigation is necessary to determine its cause.

A reliable funnel should compare consistent groups of users or sessions over a defined period, rather than simply counting unrelated events.

Repeated actions must not incorrectly inflate conversion rates.

## 6. Web Vitals

Web Vitals are measurements used to evaluate different aspects of the experience of interacting with a website.

They help transform subjective observations, such as "the page feels slow", into measurable information.

The three Core Web Vitals are:

- Largest Contentful Paint (LCP).
- Interaction to Next Paint (INP).
- Cumulative Layout Shift (CLS).

Together, they measure loading performance, responsiveness and visual stability.

## 7. Largest Contentful Paint (LCP)

LCP measures the time required for the largest eligible content element within the initial viewport to become visible.

This element may be an image or a substantial block of text.

Consider a travel website with a large destination photograph displayed at the top of its home page.

When the browser initially loads the page, the navigation and some text may become visible first. If the photograph is the largest eligible content element, its rendering contributes to the LCP measurement.

A slow LCP indicates that users may need to wait too long before seeing important page content.

Common causes include:

- Slow server responses.
- Large images.
- Render-blocking resources.
- Delayed resource discovery.
- Excessive client-side rendering.

Previous optimisation techniques can contribute to improving LCP:

- Image optimisation.
- Server-side rendering.
- Caching.
- Font optimisation.
- Reducing unnecessary JavaScript.

Lazy loading should not be applied indiscriminately to important above-the-fold content because delaying an LCP candidate can worsen loading performance.

## 8. Interaction to Next Paint (INP)

INP measures how responsive a page is to user interactions throughout its lifetime.

When a user clicks a button, presses a key or taps the interface, the browser must process the interaction and eventually render the resulting visual update.

The process can be divided into three phases:

User Interaction
       |
       v
Input Delay
       |
       v
Event Processing
       |
       v
Presentation Delay
       |
       v
Next Visual Update

Input delay occurs when the browser is busy and cannot immediately execute the interaction handler.

Event processing represents the execution of the associated event handlers.

Presentation delay represents the remaining time before the browser displays the resulting frame.

INP generally reflects one of the slowest qualifying interactions, rather than the average duration of all interactions.

For example, selecting a seat in an airline reservation application should provide immediate visual feedback.

If JavaScript performs expensive calculations on the main thread, the selected seat may take noticeably longer to update.

Common causes of poor INP include:

- Long JavaScript tasks.
- Expensive event handlers.
- Unnecessary React re-renders.
- Large DOM updates.
- Excessive work on the browser's main thread.

Reducing client-side JavaScript and splitting expensive operations into smaller tasks can improve responsiveness.

Moving appropriate work into Server Components can also reduce the JavaScript workload delivered to the browser.

## 9. Cumulative Layout Shift (CLS)

CLS measures unexpected visual movement of page elements.

Consider a checkout page containing a payment button.

While the user is preparing to click it, an image loads above the button without having reserved sufficient space.

The button suddenly moves downward, potentially causing the user to click another element.

This behaviour creates a poor user experience.

Unlike LCP and INP, CLS is not measured in milliseconds.

It is a dimensionless score calculated from unexpected layout shifts. More precisely, it represents the largest accumulated score within a qualifying group of layout shifts.

Common causes include:

- Images without reserved dimensions.
- Dynamically inserted content.
- Advertisements without reserved space.
- Layout changes caused by font loading.

Next.js features such as `next/image` and `next/font` can help reduce these problems when configured correctly.

Not every visual movement contributes to CLS. Certain expected changes associated with recent user interactions are excluded.

## 10. Core Web Vitals Thresholds

| Metric | Good | Needs Improvement | Poor |
|---|---|---|---|
| LCP | Up to 2.5 s | Above 2.5 s to 4 s | Above 4 s |
| INP | Up to 200 ms | Above 200 ms to 500 ms | Above 500 ms |
| CLS | Up to 0.1 | Above 0.1 to 0.25 | Above 0.25 |

These thresholds describe recommended user experience targets.

When evaluating field data, the 75th percentile is generally used.

For example, if the 75th percentile of LCP is 2.4 seconds, approximately 75% of the measured experiences have an LCP of 2.4 seconds or less.

Percentiles are useful because averages can hide users who experience significantly worse performance.

Mobile and desktop results should also be evaluated separately when possible.

## 11. Additional Web Vitals

### First Contentful Paint (FCP)

FCP measures when the browser first displays content from the page.

This content may include text, an image or another eligible visual element.

FCP helps determine how long a user waits before seeing the first meaningful indication that the page is loading.

Unlike LCP, it does not measure when the largest content element becomes visible.

A page may have a fast FCP but a slow LCP if the initial text appears quickly while the main image takes much longer to render.

### Time to First Byte (TTFB)

TTFB represents the elapsed time between the beginning of a navigation request and the arrival of the first byte of the response.

It can be influenced by:

- DNS resolution.
- Network latency.
- Connection establishment.
- Redirects.
- Server processing.
- Cache availability.

A slow TTFB can delay subsequent rendering operations.

Caching, efficient data fetching and appropriate infrastructure can help improve it.

FCP and TTFB provide valuable diagnostic information, but they are not Core Web Vitals.

## 12. Real User Monitoring (RUM)

Real User Monitoring collects performance information from actual application users.

This approach differs from laboratory testing.

Laboratory testing evaluates performance under controlled conditions using tools such as Lighthouse.

Real User Monitoring observes experiences from production environments.

| Aspect | Laboratory Data | Field Data |
|---|---|---|
| Environment | Controlled | Real-world |
| Devices | Simulated or selected | Actual user devices |
| Network | Configured conditions | Actual connections |
| Reproducibility | Generally higher | Generally lower |
| Main purpose | Diagnose problems | Understand actual experiences |

Laboratory testing is valuable for detecting and investigating performance issues before deployment.

Field data is valuable for determining whether those problems affect real users.

Both approaches should complement each other.

## 13. useReportWebVitals

Next.js provides the `useReportWebVitals` hook through the `next/web-vitals` module.

This hook allows an application to receive performance measurements collected in the browser.

The hook accepts a callback that receives metric information.

Common metric properties include:

| Property | Description |
|---|---|
| `id` | Identifier associated with the metric instance. |
| `name` | Name of the metric, such as LCP or INP. |
| `value` | Current measurement. |
| `delta` | Difference from the previous reported value. |
| `rating` | Classification of the measurement quality. |
| `entries` | Associated browser performance entries. |
| `navigationType` | Navigation context associated with the measurement. |

Timing metrics generally use milliseconds, while CLS uses a dimensionless score.

The hook does not provide a complete analytics platform by itself.

It receives measurements, but the application must decide how to process, store or transmit them.

### Client Component Boundary

Because these measurements originate from the browser, the hook must be used inside a Client Component.

The recommended architectural approach is to isolate the reporting logic in a small dedicated component.

Root Layout (Server Component)
          |
          +-- Application Content
          |
          +-- Web Vitals Reporter (Client Component)
                        |
                        v
                Performance Metrics

This allows the root layout to remain a Server Component while the reporting component accesses browser-based measurements.

The reporting component does not need to render a visible interface.

Its callback should also maintain a stable reference to avoid unnecessary repeated reporting of previously available measurements.

A module-level callback is a straightforward way to achieve this.

See `WebVitalsReporter` in `examples.tsx`.

## 14. Collecting and Processing Metrics

A production analytics architecture usually contains several stages.

Browser
   |
   v
Analytics Reporter
   |
   v
Collection Endpoint
   |
   v
Storage and Aggregation
   |
   v
Analytics Dashboard

The browser collects user interactions or performance measurements.

The analytics reporter transforms them into a consistent format and forwards them to a collection service.

The collection service validates and processes the incoming data.

The dashboard presents aggregated information that engineering and product teams can interpret.

Browser APIs such as `navigator.sendBeacon` and requests using `fetch` with `keepalive` can help transmit small analytics payloads, including when a user navigates away.

However, browser-based delivery is not guaranteed.

Analytics collection may be affected by network failures, browser restrictions or content blockers.

Analytics should therefore not replace authoritative transaction records.

For example, the payment system and its database should remain the source of truth for completed payments.

## 15. Vercel Web Analytics

Vercel Web Analytics is a managed service for analysing website traffic and user activity.

It provides information such as:

- Page views.
- Visitors.
- Frequently visited pages.
- Traffic sources.
- Device and browser information.
- Custom events, subject to the available service features.

Its Next.js integration handles route tracking and reduces the amount of custom infrastructure required.

For a future manual integration, the package installation command would be:

`npm install @vercel/analytics`

The App Router integration uses the `Analytics` component imported from `@vercel/analytics/next`.

The component can be rendered inside the root layout, alongside the application's content.

The service must also be configured for the corresponding Vercel project.

This lesson does not install or integrate the package.

## 16. Vercel Speed Insights

Vercel Speed Insights is a managed service designed to monitor website performance using field measurements.

It helps engineering teams understand how their applications behave on real user devices.

For example, it can help investigate whether a new deployment has increased loading times or reduced responsiveness.

For a future manual integration, the package installation command would be:

`npm install @vercel/speed-insights`

In Next.js 16, the `SpeedInsights` component is imported from `@vercel/speed-insights/next` and can be included in the root layout.

The available metric breakdowns and service features depend on the selected plan.

This lesson does not install or integrate the package.

### Managed Services Comparison

| Tool | Primary Responsibility |
|---|---|
| Vercel Web Analytics | Understand website traffic and user behaviour. |
| Vercel Speed Insights | Understand real-world performance. |
| `useReportWebVitals` | Receive browser performance metrics for custom processing. |

These mechanisms are complementary rather than equivalent.

## 17. Client-Side and Server-Side Analytics

Not every analytics event should originate from the browser.

Client-side analytics is appropriate for observations about user interfaces, such as:

- Opening a search filter.
- Selecting a payment method.
- Viewing a product.
- Interacting with a reservation form.

Server-side analytics is appropriate for authoritative business outcomes, such as:

- Confirming a reservation.
- Completing a payment.
- Issuing an invoice.
- Successfully processing a refund.

For example, a user may submit a payment and immediately close the browser.

The server may still successfully process the transaction.

If payment completion is tracked exclusively by the browser, the analytics event may never be delivered.

Recording the confirmed business outcome on the server reduces this dependency.

Reliable implementations should also account for retries and duplicate events.

## 18. Analytics Architecture

Analytics should be separated from core business logic.

Without this separation, application components may become directly coupled to a specific analytics provider.

A more maintainable approach introduces a common analytics interface.

Application Features
         |
         v
Central Analytics Service
         |
         v
Provider Adapter
         |
         v
External Analytics Provider

Application features describe what happened.

The central service defines accepted event structures and reporting rules.

The adapter translates these events into the format required by a particular provider.

This architecture provides several benefits:

- Consistent event names.
- Type-safe event properties.
- Easier testing.
- Reduced provider coupling.
- Centralised data filtering.
- Simpler provider replacement.

However, the implementation should remain proportional to the complexity of the application.

A small application may only require a straightforward reporting function, while a large transactional platform may benefit from dedicated analytics modules.

## 19. Privacy and Data Minimisation

Analytics should collect only the information necessary to achieve its specified objectives.

Sensitive information should not be included in analytics payloads.

Examples include:

- Passwords.
- Authentication tokens.
- Credit card numbers.
- Security codes.
- Passport numbers.
- Personal medical information.

Applications should also avoid sending complete URLs when they may contain sensitive path parameters or query parameters.

For example, reporting a normalised route category such as `booking-details` is preferable to reporting a URL containing a private booking reference.

Analytics implementations should account for applicable privacy requirements, organisational policies and user consent preferences where required.

## 20. Manual Next.js Integration

The code examples in this collection are intentionally independent of an existing Next.js application.

To study the reporting components in an App Router application:

1. Copy `examples.tsx` into an appropriate application component directory.
2. Import `WebVitalsReporter` and `PageViewReporter` into the root layout.
3. Render the reporters alongside the application content.
4. Keep the root layout as a Server Component.
5. Inspect the browser console while interacting with the application.

Depending on the application's routing and Cache Components configuration, components using `usePathname` may need a Suspense boundary.

The examples report information exclusively to the local console. They do not transmit information to external services.

No additional analytics dependencies are required for these examples.

## 21. Advantages and Limitations

### Advantages

- Supports evidence-based technical decisions.
- Helps detect performance regressions.
- Reveals user interaction patterns.
- Helps identify problematic conversion stages.
- Supports continuous performance optimisation.

### Limitations

- Analytics provides observations, not automatic explanations.
- Browser-based data collection can be incomplete.
- Incorrect event definitions can produce misleading results.
- Additional tracking code consumes network and browser resources.
- Excessive data collection creates privacy and maintenance risks.

Analytics should be treated as a decision-support mechanism rather than an absolute representation of every user interaction.

## 22. Summary

Analytics enables teams to understand how users interact with an application and how the application behaves in real-world conditions.

Web Analytics focuses on user behaviour and business outcomes, while Performance Analytics focuses on technical experience.

Next.js provides `useReportWebVitals` for receiving browser performance measurements. Managed services such as Vercel Web Analytics and Vercel Speed Insights can provide additional collection and visualisation capabilities.

An effective analytics architecture combines meaningful event definitions, reliable data collection, appropriate performance measurements, privacy protection and separation from core business logic.