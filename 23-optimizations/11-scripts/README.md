# Script Optimization in Next.js

## 1. Introduction

Modern web applications frequently integrate external JavaScript resources to provide functionality that is not implemented directly within the application.

These integrations may include:

- Payment gateways.
- Fraud prevention systems.
- Identity verification services.
- Analytics platforms.
- Customer support widgets.
- Interactive maps.
- Marketing platforms.
- Session monitoring tools.

Although these integrations provide important functionality, they also introduce additional JavaScript that must be downloaded, parsed and executed by the browser.

Consider an airline reservation application.

The application may integrate a payment provider, a fraud prevention system, an analytics platform and a customer support widget.

If every external script is loaded immediately when a customer visits the home page, the browser may spend resources processing functionality that the customer does not yet need.

For example, a payment SDK is generally unnecessary while the customer is simply searching for available flights.

Loading scripts according to their actual responsibilities and timing requirements can significantly improve application performance.

Next.js provides the Script component to help developers control when and where these resources are loaded.

## 2. Understanding Browser Script Execution

When a browser receives an HTML document, it begins processing its contents to construct the Document Object Model (DOM).

During this process, the browser may discover references to additional resources such as stylesheets, images and JavaScript files.

The simplified process is:

```text
HTML Response
      |
      v
HTML Parsing
      |
      v
DOM Construction
      |
      v
Style and Layout Calculation
      |
      v
Page Rendering
```

JavaScript can interact with the DOM, modify application state and execute business-related client logic.

However, JavaScript execution also consumes browser resources.

When the browser encounters a traditional external script without an appropriate loading attribute, HTML parsing may be interrupted while the script is downloaded and executed.

This interruption can delay the discovery and processing of subsequent resources.

The way scripts are loaded therefore has a direct impact on how efficiently the browser can construct and display the page.

## 3. Render-Blocking and Parser-Blocking Scripts

A traditional external script can be declared as follows:

```html
<script src="/scripts/application.js"></script>
```

For a typical parser-inserted classic script, the browser may perform the following sequence:

```text
HTML Parsing
      |
      v
Script Discovered
      |
      v
HTML Parsing Pauses
      |
      v
Script Download
      |
      v
Script Execution
      |
      v
HTML Parsing Resumes
```

This is commonly described as parser-blocking behaviour.

Parser blocking can also delay rendering because the browser cannot continue constructing the remaining document normally.

The distinction is that parser blocking directly interrupts HTML processing, while render blocking delays the presentation of page content.

The exact impact depends on the script's location, loading behaviour and the browser's rendering pipeline.

For example, placing a large analytics script near the beginning of an HTML document may delay the processing of important application content.

This is undesirable when the script is not essential to the initial user experience.

## 4. The Browser Main Thread

The browser's main thread performs many important activities, including:

- JavaScript execution.
- Event processing.
- DOM manipulation.
- Style calculation.
- Layout calculation.
- Rendering-related work.

External scripts compete with application code for available execution time.

Even when a script is downloaded asynchronously, its execution may still occupy the main thread.

Consider a customer interacting with a checkout form.

While the customer selects a payment method, an external marketing script may execute a computationally expensive operation.

The browser may be unable to respond immediately to the customer's interaction because its main thread is occupied.

This can negatively affect Interaction to Next Paint (INP), which was studied in the Analytics collection.

External scripts can also affect:

- LCP by competing with important resources and rendering work.
- CLS when widgets introduce unexpected layout changes.
- Memory consumption through retained objects and event listeners.
- Network usage through additional requests.

Script optimisation is therefore not limited to reducing download time.

It must also consider execution cost and the moment at which execution occurs.

## 5. Native JavaScript Loading Strategies

Before studying the Next.js Script component, it is important to understand the loading mechanisms provided by HTML.

The principal mechanisms for external classic scripts include:

- Standard script loading.
- Async loading.
- Deferred loading.

### Standard Script Loading

```html
<script src="/scripts/application.js"></script>
```

The browser may pause HTML parsing while the script is downloaded and executed.

This approach can be appropriate when subsequent document processing explicitly depends on that script.

However, unnecessary synchronous scripts should generally be avoided.

### Async Loading

```html
<script async src="/scripts/analytics.js"></script>
```

The `async` attribute allows the browser to download the script while continuing to parse the HTML.

When the download completes, the browser executes the script as soon as it can.

```text
HTML Parsing  ------------------------->

Script Download       ------------>
Script Execution                  -->
```

Execution may still interrupt HTML parsing or occupy the main thread.

A significant characteristic of asynchronous scripts is that their execution order is not guaranteed.

For example, if two independent asynchronous scripts are downloaded at different speeds, the second script may execute before the first.

This behaviour is suitable for scripts that do not depend on a particular execution order.

### Deferred Loading

```html
<script defer src="/scripts/application.js"></script>
```

The `defer` attribute allows the script to be downloaded while HTML parsing continues.

Deferred classic scripts execute after the document has been parsed and before the DOMContentLoaded event.

```text
HTML Parsing  -------------------------> Complete

Script Download      ------------>
Script Execution                         -------->
```

Deferred classic scripts preserve their document order.

This makes them useful when scripts depend on the completed DOM or on other deferred scripts.

JavaScript modules have their own loading behaviour and are deferred by default unless configured otherwise.

### Comparison

| Behaviour | Standard Script | Async | Defer |
|---|---|---|---|
| Download can interrupt HTML parsing | Yes | No | No |
| Execution waits for HTML parsing | No | Not necessarily | Yes |
| Document execution order is preserved | Yes | No | Yes |
| Suitable for independent scripts | Sometimes | Yes | Yes |
| Suitable for ordered dependencies | Yes | No | Yes |

Even deferred scripts can negatively affect responsiveness when their execution requires substantial main-thread work.

Loading strategy and execution cost are separate performance considerations.

## 6. The Next.js Script Component

Next.js provides a dedicated component for managing script loading.

The component is available through:

```tsx
import Script from "next/script";
```

The Script component allows developers to associate script loading with the application lifecycle.

Instead of relying exclusively on HTML parsing behaviour, developers can describe when a script should become available relative to Next.js initialization, React hydration and browser activity.

For example:

```tsx
<Script
  src="/scripts/analytics.js"
  strategy="afterInteractive"
/>
```

The Script component provides capabilities such as:

- Script loading strategies.
- Integration with application routes and layouts.
- Prevention of unnecessary repeated script loading.
- Script lifecycle callbacks.
- Inline script support.
- Forwarding of supported HTML script attributes.

It is particularly useful for scripts that must be loaded separately from the application's normal JavaScript module graph.

The Script component does not replace ordinary TypeScript or JavaScript imports.

Application modules that participate in the normal build process should generally continue to use standard imports.

## 7. Script Loading Strategies in Next.js

Next.js provides four script loading strategies.

| Strategy | Purpose |
|---|---|
| `beforeInteractive` | Prioritise critical scripts during initial application loading. |
| `afterInteractive` | Load scripts after hydration has begun. |
| `lazyOnload` | Defer low-priority scripts until browser idle time. |
| `worker` | Experimentally execute compatible scripts in a web worker. |

The first three strategies are available for App Router applications.

The worker strategy remains experimental and is not supported by App Router.

Selecting a strategy requires understanding the functional importance of the script.

A script that is essential before application initialization has different requirements from a customer satisfaction survey that can be displayed later.

## 8. The beforeInteractive Strategy

The `beforeInteractive` strategy prioritises scripts that need to become available early in the application lifecycle.

Next.js includes the associated script information in the initial server-generated HTML.

These scripts are fetched early, ahead of the ordinary Next.js client modules.

Their execution is managed by the framework without making them an explicit requirement for hydration to finish.

Nevertheless, downloading and executing their contents can still compete for browser resources.

The conceptual lifecycle is:

```text
Initial HTML Response
         |
         v
Early Script Loading
         |
         v
Next.js Client Initialization
         |
         v
Application Hydration
```

This diagram represents loading priority rather than a strict independent execution timeline.

### Appropriate Use Cases

Potential use cases include:

- Site-wide consent management systems.
- Critical bot detection scripts.
- Early security-related integrations.
- Essential browser initialization requirements.

For example, an organisation may require a consent management system to become available before non-essential tracking mechanisms are introduced.

That requirement may justify prioritising its initialization.

However, not every security-related script should automatically use this strategy.

Its placement must reflect the actual integration requirements.

### Placement Requirements

In App Router, scripts using `beforeInteractive` belong in a root layout.

A typical location is:

`app/layout.tsx`

Next.js places the relevant script information in the document head regardless of its position within the root layout JSX.

These scripts are designed for requirements that apply across the root layout's application scope.

They execute once per document load rather than being executed again on every client-side navigation.

### Limitations

The `beforeInteractive` strategy should not be used indiscriminately.

Every prioritised script competes with other initial application resources.

Additionally:

- `onLoad` cannot be used with this strategy.
- `onError` cannot be used with this strategy.
- It is unsuitable for ordinary page-specific scripts.

The root layout example in `examples.tsx` illustrates this placement requirement.

## 9. The afterInteractive Strategy

The `afterInteractive` strategy is the default strategy of the Next.js Script component.

It loads scripts on the client after some hydration has already occurred.

The conceptual lifecycle is:

```text
HTML Response
      |
      v
Application Rendering
      |
      v
Hydration Begins
      |
      v
External Script Loading
      |
      v
Script Becomes Available
```

This strategy is useful for important functionality that does not need to execute before the application's initial client initialization.

### Appropriate Use Cases

Examples include:

- Payment SDKs.
- Analytics integrations.
- Interactive maps.
- Identity verification widgets.
- Checkout-related third-party functionality.

Consider a financial application with a payment integration.

The customer must first navigate through product information and checkout details.

The payment SDK can be loaded when the customer reaches the payment interface rather than when the application first opens.

This avoids unnecessarily loading payment functionality for customers who never initiate checkout.

### Architectural Implications

The `afterInteractive` strategy can be used in individual pages and layouts.

This enables feature-specific script loading.

For example, a payment script can belong to the checkout feature rather than the application's root layout.

The script's functional scope and its loading scope should be aligned.

## 10. The lazyOnload Strategy

The `lazyOnload` strategy defers scripts until the browser has completed its initial loading work and has an idle opportunity.

Its purpose is to prioritise important application functionality over secondary integrations.

The conceptual lifecycle is:

```text
Initial Application Resources
             |
             v
Application Loading
             |
             v
Browser Load Completion
             |
             v
Browser Idle Opportunity
             |
             v
Low-Priority Script Loading
```

The exact execution time depends on browser activity and resource availability.

Browser idle scheduling does not guarantee that the script will execute at a particular fixed time.

### Appropriate Use Cases

Examples include:

- Optional customer support widgets.
- Customer satisfaction surveys.
- Social media integrations.
- Non-critical marketing widgets.
- Background engagement tools.

Consider a healthcare portal.

A customer satisfaction survey is not required for a patient to view appointment availability.

Deferring the survey allows the application to prioritise its primary functionality.

### Limitations

A script using `lazyOnload` may not be available immediately.

This makes the strategy inappropriate for functionality that the user must be able to access without delay.

For example, if a customer immediately requests assistance, an explicitly user-triggered support script may be more appropriate than waiting for browser idle time.

## 11. The worker Strategy

Web workers allow JavaScript to execute in a separate execution environment rather than directly on the browser's main thread.

This can reduce competition between computational work and application interactions.

Next.js provides an experimental script loading strategy named `worker`, designed to offload compatible scripts.

```text
Browser Main Thread
        |
        +-- React
        |
        +-- User Interactions
        |
        +-- Rendering
        |
        v
Worker Environment
        |
        +-- Compatible External Script
```

However, web workers cannot directly access the document and ordinary DOM APIs in the same way as main-thread scripts.

Third-party scripts may depend on those capabilities.

Moving them into a worker environment can therefore introduce compatibility problems.

The relevant Next.js integration uses additional tooling to support this execution model.

In the current Next.js 16 documentation:

- The worker strategy remains experimental.
- It requires additional configuration and dependencies.
- It is limited to the Pages Router.
- It is not supported by the App Router.

Consequently, this collection does not implement or enable the worker strategy.

## 12. Choosing the Appropriate Strategy

Script loading decisions should begin with functional requirements.

| Script | Possible Strategy | Reason |
|---|---|---|
| Site-wide consent manager | `beforeInteractive` | May require early initialization. |
| Checkout payment SDK | `afterInteractive` | Required within a particular business feature. |
| Flight destination map | `afterInteractive` | Needed when its feature becomes available. |
| Optional customer survey | `lazyOnload` | Does not contribute to initial functionality. |
| Low-priority support plugin | `lazyOnload` | Can wait until initial application work completes. |
| Explicitly requested support widget | Conditional `afterInteractive` | The user has expressed an immediate need. |

These are architectural examples rather than universal rules.

A particular provider may have integration requirements that justify another strategy.

The most important principle is to avoid treating every external script as equally important.

## 13. Script Loading Scope

The placement of a Script component determines which part of the application introduces that script.

Next.js supports loading scripts at different levels.

### Application Scope

A script included in the root layout is available across the corresponding application scope.

```text
app/
├── layout.tsx
├── page.tsx
├── products/
└── checkout/
```

This is appropriate for integrations required throughout the application.

However, placing unnecessary scripts in the root layout causes unrelated routes to incur their loading costs.

### Layout Scope

A script can be associated with a feature layout.

```text
app/
├── layout.tsx
├── products/
└── checkout/
    ├── layout.tsx
    ├── review/
    └── payment/
```

A payment integration included within the checkout layout can be introduced when users enter that feature.

It is not necessary to load the script while users are browsing products.

### Page Scope

Some scripts are required by only one page.

For example:

```text
app/
└── locations/
    └── page.tsx
```

An interactive branch locator may require a mapping SDK that is irrelevant to the rest of a banking application.

Loading that SDK at page level reduces its initial impact elsewhere.

Script placement is therefore both a performance decision and an architectural decision concerning feature ownership.

## 14. Script Deduplication

Client-side navigation does not normally reload the entire HTML document.

Without appropriate script management, navigating repeatedly between routes could attempt to introduce the same external scripts multiple times.

This may result in:

- Duplicate initialization.
- Repeated network activity.
- Duplicate global event listeners.
- Multiple widget instances.
- Unexpected provider behaviour.

The Next.js Script component tracks loaded resources to avoid unnecessary repeated loading.

For example, a script associated with a persistent checkout layout does not need to be reloaded every time the user navigates between nested checkout pages.

However, script loading and application initialization are different responsibilities.

A script can remain available while the component that uses it is unmounted.

When the component mounts again, its widget may need to be initialized again even though the external script has already been loaded.

Removing or unmounting a Script component also does not automatically undo every side effect created by the script.

Provider-specific cleanup may still be necessary.

## 15. Script Lifecycle Callbacks

External scripts frequently expose functionality that cannot be used until their JavaScript has been loaded.

Next.js provides callbacks for observing script loading events.

The principal callbacks are:

- `onLoad`.
- `onReady`.
- `onError`.

These callbacks must be used within Client Components.

They represent browser-side events rather than server-side rendering activities.

## 16. The onLoad Callback

The `onLoad` callback executes after the external script finishes loading successfully.

It is useful for operations that need to occur in response to the script's initial load.

Examples include:

- Recording successful script loading.
- Collecting loading diagnostics.
- Running a one-time initialization operation when appropriate.

For example, a checkout feature may record that the payment provider's JavaScript file has successfully loaded.

However, loading a script does not guarantee that every service provided by its SDK is operational.

The provider may still require:

- Additional initialization.
- Authentication.
- Configuration.
- Network communication.

The callback confirms script loading, not successful completion of the associated business operation.

The `onLoad` callback is not supported by the `beforeInteractive` strategy.

## 17. The onReady Callback

The `onReady` callback executes after the script becomes available and again when the associated component mounts subsequently.

This makes it useful for initializing widgets that are recreated during route navigation.

Consider an application containing an interactive map.

1. The customer opens the branch locator page.
2. Next.js loads the mapping SDK.
3. The application initializes a map within a container.
4. The customer navigates to another page.
5. The map component is unmounted.
6. The customer returns to the branch locator.
7. The SDK may already be loaded.
8. The map component must be initialized again.

```text
First Component Mount
         |
         v
Script Loads
         |
         v
onReady()
         |
         v
Widget Initialization


Subsequent Component Mount
         |
         v
Previously Loaded Script
         |
         v
onReady()
         |
         v
Widget Reinitialization
```

The `onReady` callback supports this lifecycle.

It is especially useful when integrating libraries that mount content into DOM elements.

Initialization should remain safe when repeated, and widget resources should be released when the associated component unmounts where the provider supports cleanup.

## 18. The onError Callback

The `onError` callback executes when an external script fails to load.

Script loading failures may occur because of:

- Unavailable external services.
- Network connectivity problems.
- Invalid resource URLs.
- Content blocking.
- Content Security Policy restrictions.

An application should not assume that an external dependency will always be available.

Consider a checkout application where a payment SDK fails to load.

The application should provide appropriate feedback and avoid presenting unavailable functionality as operational.

Depending on the business requirements, it may:

- Display an error message.
- Offer an approved alternative payment method.
- Allow the user to retry through an appropriate recovery mechanism.
- Report the failure to monitoring infrastructure.

A loading error callback does not capture every exception that may occur later inside an already loaded SDK.

Provider-specific error handling and application-level error management remain necessary.

The `onError` callback is unavailable with the `beforeInteractive` strategy.

### Callback Comparison

| Callback | Main Responsibility |
|---|---|
| `onLoad` | Observe successful initial script loading. |
| `onReady` | Handle script availability and subsequent component mounts. |
| `onError` | Observe script loading failures. |

Selecting the correct callback requires understanding whether the operation concerns the script resource or the lifecycle of the component that consumes it.

## 19. Inline Scripts

Not every script must originate from an external JavaScript file.

The Script component also supports inline JavaScript.

For example:

```tsx
<Script
  id="application-initialization"
  strategy="afterInteractive"
>
  {`console.info("Application initialized");`}
</Script>
```

The JavaScript is provided directly as content rather than through an external `src` URL.

Inline scripts may be useful for:

- Small initialization routines.
- Provider bootstrap configuration.
- Integration-specific setup.

Next.js requires a unique `id` for inline scripts so that they can be tracked and managed appropriately.

Inline code must be treated carefully.

Application developers should avoid interpolating untrusted user input into executable JavaScript strings.

Ordinary React components, TypeScript functions and module imports are generally preferable for regular application logic.

Inline scripts should be reserved for cases where their particular execution model is required.

## 20. Conditional and On-Demand Script Loading

Sometimes a script should not be loaded until a particular condition is satisfied.

For example, a customer support integration may only be required when a customer selects a support button.

The application can conditionally render the Script component after that interaction.

```text
Page Loaded
      |
      v
Customer Requests Support
      |
      v
Render Script Component
      |
      v
Download and Execute Support SDK
      |
      v
Initialize Support Functionality
```

This creates a stronger loading boundary than simply using a low-priority strategy.

The script is not introduced by that component until the condition becomes true.

Conditional loading can also support:

- Feature-specific integrations.
- User preferences.
- Applicable consent requirements.
- Optional widgets.
- Expensive functionality that is rarely used.

However, preventing a script from loading initially does not automatically remove it or undo its previous side effects after the condition changes.

For example, withdrawing consent may require additional provider-specific cleanup and data-handling mechanisms.

The Script component alone does not implement a complete consent management system.

## 21. next/script vs Dynamic Imports

The previous Lazy Loading collection introduced dynamic imports as a mechanism for deferring JavaScript modules.

Both techniques can delay the loading of JavaScript, but their responsibilities differ.

### Dynamic Imports

Dynamic imports load JavaScript modules participating in the module and bundling system.

They are appropriate for:

- React components.
- Internal application modules.
- Installed JavaScript libraries.
- Feature-specific implementation code.

### next/script

The Script component manages scripts that are delivered separately from the ordinary module graph.

It is appropriate for:

- Externally hosted SDKs.
- Provider bootstrap scripts.
- Independently served JavaScript files.
- Inline script integrations.

| Aspect | Dynamic Imports | next/script |
|---|---|---|
| Main purpose | Defer application modules | Manage separately delivered scripts |
| Module graph integration | Yes | Not normally |
| Loading control | Import execution or component rendering | Script loading strategies |
| Typical use | Lazy-loaded features | Third-party SDK integrations |
| Execution callbacks | Promise and React mechanisms | onLoad, onReady and onError |

Applications may combine these mechanisms.

A feature can be lazy-loaded through a dynamic import and introduce an external SDK using the Script component only after the feature becomes available.

## 22. Content Security Policy

Loading external JavaScript introduces security concerns.

An external script executes within the application's browser environment and may gain access to functionality available to that execution context.

If the script or its delivery infrastructure is compromised, the application may be exposed to malicious behaviour.

Content Security Policy, commonly abbreviated as CSP, allows an application to define restrictions on the resources that the browser is permitted to load or execute.

For scripts, relevant policies can include:

- Approved script origins.
- Cryptographic hashes.
- Per-request nonces.

A nonce is a unique value associated with an authorised script execution policy.

Next.js supports passing a nonce to the Script component.

The nonce must correspond to the policy applied to the actual response.

It should not be hardcoded or reused across requests.

Per-request nonce-based CSP also has architectural implications because the application must support request-time rendering to associate the nonce with the generated document.

This can affect static rendering and caching strategies.

CSP is an important defence mechanism, but allowing a third-party script to execute does not make that script inherently trustworthy.

This collection does not modify the application's CSP configuration.

## 23. Subresource Integrity

Subresource Integrity, commonly abbreviated as SRI, allows browsers to verify that a downloaded resource matches an expected cryptographic hash.

Consider an external JavaScript file distributed through a CDN.

The application can specify an expected integrity value.

When the browser retrieves the script, it compares the downloaded resource with that value.

```text
Download External Script
           |
           v
Calculate Resource Hash
           |
           v
Compare with Expected Hash
           |
     +-----+-----+
     |           |
     v           v
   Match      Mismatch
     |           |
     v           v
  Execute      Block
```

If the contents do not match the expected value, the browser blocks its execution.

SRI is particularly useful for externally hosted resources with stable, versioned contents.

Cross-origin integrity checks also require compatible CORS behaviour from the resource server.

The Script component can forward relevant HTML attributes such as:

- `integrity`.
- `crossOrigin`.
- `nonce`.

Not every third-party SDK provides a stable resource suitable for integrity pinning.

A script that changes frequently under the same URL may fail integrity verification when the provider updates it.

Consequently, integrity policies must be coordinated with the provider's release and distribution model.

## 24. Security and Privacy Considerations

External script providers should be evaluated before their SDKs are integrated into an application.

Relevant considerations include:

- The provider's trustworthiness.
- The information accessed by the script.
- Requested permissions.
- Network destinations.
- Data collection behaviour.
- Dependency update practices.
- Compatibility with organisational security policies.

These requirements are especially important in applications dealing with financial, healthcare or identity-related information.

For example, a payment SDK may have strict requirements regarding how sensitive payment fields are handled.

The application's normal analytics or logging mechanisms should not receive sensitive information simply because it is accessible within the browser.

External scripts should also be selected from trusted configuration rather than accepting arbitrary script URLs supplied by users.

Deferring a script improves loading behaviour, but it does not isolate the script from the page or eliminate its security risks.

Performance optimisation and security controls are complementary responsibilities.

## 25. Architectural Considerations

A maintainable application should associate external integrations with the features that depend on them.

Consider the following structure:

```text
Application
     |
     +-- Global Integrations
     |       |
     |       +-- Essential Consent Management
     |
     +-- Checkout Feature
     |       |
     |       +-- Payment SDK
     |       +-- Feature-Specific Verification
     |
     +-- Branch Locator Feature
     |       |
     |       +-- Mapping SDK
     |
     +-- Support Feature
             |
             +-- Optional Support Widget
```

Each feature defines the integration it requires.

A dedicated integration component can manage:

- Script loading strategy.
- Script availability.
- Initialization.
- Loading errors.
- Cleanup responsibilities.

The business feature should not need to implement the same script management logic repeatedly.

However, centralising every script in a single global component can introduce unnecessary dependencies between unrelated features.

The architecture should preserve feature ownership while promoting consistent loading and security practices.

## 26. Measuring Script Performance

Script loading decisions should be validated through performance measurements rather than assumptions.

Useful browser development tools include:

- Network panel.
- Performance panel.
- Lighthouse.
- JavaScript coverage tools.

These tools can help identify:

- Script download sizes.
- Request timing.
- Main-thread execution cost.
- Long tasks.
- Unused JavaScript.
- Changes in page responsiveness.

The Web Vitals studied previously can also help evaluate the real-world impact of script loading decisions.

For example, if introducing a third-party widget causes INP to increase, developers should investigate its execution cost and initialization behaviour.

Changing from `afterInteractive` to `lazyOnload` may reduce interference during initial loading.

However, it does not reduce the script's total computational cost once execution begins.

In some situations, removing, replacing or limiting an integration may be more effective than changing its loading strategy.

## 27. Manual Next.js Integration

The accompanying `examples.tsx` file demonstrates the Script component and its loading lifecycle.

External script URLs are received through explicitly provided component properties.

A real integration must supply an approved script URL and follow the corresponding provider's initialization requirements.

To study the examples in an existing Next.js application:

- Place callback-based integration components in Client Components.
- Place site-wide beforeInteractive scripts in the root layout.
- Place feature-specific scripts in the corresponding pages or layouts.
- Provide valid script URLs for actual resources.
- Observe script loading through the browser's Network panel.
- Confirm that widgets initialize and clean up appropriately.

The inline script example can be studied without an external provider.

No third-party packages, SDKs or configuration changes are required by this collection.

## 28. Advantages and Limitations

### Advantages

- Better control over script loading priority.
- Reduced unnecessary initial JavaScript loading.
- Integration with Next.js routing and layouts.
- Support for script lifecycle callbacks.
- Reduced risk of duplicate script loading.
- Improved separation between application features and external integrations.

### Limitations

- External scripts still consume network and execution resources.
- Deferred execution does not eliminate main-thread blocking.
- Provider-specific initialization and cleanup remain necessary.
- Script availability does not guarantee service availability.
- External dependencies can introduce security and privacy risks.
- The experimental worker strategy is unavailable in App Router.

## 29. Summary

Script optimisation involves controlling when, where and how JavaScript resources are introduced into an application.

Traditional HTML provides standard, asynchronous and deferred loading mechanisms.

Next.js extends script management through the Script component, providing loading strategies integrated with the application lifecycle.

The beforeInteractive strategy prioritises critical site-wide scripts, afterInteractive loads scripts after hydration has begun, and lazyOnload defers secondary functionality until browser idle time.

Script lifecycle callbacks support initialization, remounting and error handling.

Effective script architecture requires careful consideration of feature scope, execution cost, provider dependencies, security and privacy.

The objective is not simply to load scripts later, but to load only the necessary functionality at the appropriate time.