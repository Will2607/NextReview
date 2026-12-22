# OpenTelemetry in Next.js

## 1. Introduction

Modern applications frequently rely on multiple services to complete a single business operation.

Consider an airline reservation platform developed with Next.js.

When a customer completes a booking, the application may need to communicate with several independent systems:

- Authentication service.
- Flight inventory service.
- Pricing service.
- Payment service.
- Reservation service.
- Notification service.

Although the customer perceives the booking as a single operation, completing it may require several network requests and multiple internal processes.

If the reservation takes longer than expected, identifying the responsible service can be difficult.

Each service may generate its own logs, use different monitoring libraries and maintain independent diagnostic information.

Consequently, understanding the complete execution journey becomes increasingly difficult as the architecture grows.

OpenTelemetry addresses this problem by providing standard mechanisms for generating, collecting and exporting telemetry across applications and services.

It enables engineering teams to understand how different components contribute to a business operation without requiring every component to use a proprietary monitoring solution.

## 2. What Is OpenTelemetry?

OpenTelemetry, commonly abbreviated as OTel, is an open-source observability framework that provides specifications, APIs, SDKs and supporting tools for software instrumentation.

It supports the generation, collection, processing and export of telemetry signals, particularly:

- Traces.
- Metrics.
- Logs.

OpenTelemetry is not a monitoring dashboard or a telemetry database.

Its primary responsibility is to produce and transport standardised telemetry that can be consumed by other systems.

For example, an application can use OpenTelemetry to generate distributed traces and export them to Jaeger.

Another application can use the same instrumentation approach while exporting telemetry to a commercial observability platform.

The business application does not necessarily need to change its instrumentation code when the destination changes.

## 3. Instrumentation and OpenTelemetry

In the previous collection, instrumentation was introduced as the process of adding observation mechanisms to an application.

OpenTelemetry provides a standardised way to implement those mechanisms.

Consider a payment operation.

A custom instrumentation implementation might manually calculate execution time and write the result to the console.

This approach is sufficient for basic local diagnostics.

However, more advanced requirements may include:

- Associating the payment operation with an incoming request.
- Connecting the payment operation to a downstream service.
- Recording structured attributes.
- Propagating contextual information across HTTP requests.
- Exporting telemetry to a centralised platform.
- Applying sampling strategies.

Implementing all these capabilities independently would introduce significant complexity.

OpenTelemetry provides established abstractions and conventions for solving these problems.

| Concept | Responsibility |
|---|---|
| Instrumentation | Observe software execution. |
| OpenTelemetry | Standardise how telemetry is generated and transported. |
| Telemetry | Represent the information produced by instrumentation. |
| Observability Backend | Store, query and visualise telemetry. |

OpenTelemetry does not replace instrumentation.

It provides tools and standards for implementing instrumentation consistently.

## 4. Vendor Neutrality

One of the primary objectives of OpenTelemetry is reducing dependency on proprietary observability APIs.

Consider an application whose business services directly invoke methods from a specific monitoring provider.

Application Features
         |
         v
Proprietary Monitoring SDK
         |
         v
Monitoring Provider

If the organisation decides to replace the monitoring provider, developers may need to modify instrumentation throughout the application.

OpenTelemetry introduces a more standardised architecture.

Application Features
         |
         v
OpenTelemetry API
         |
         v
OpenTelemetry SDK
         |
         v
Configurable Exporter
         |
         v
Observability Backend

The application interacts with standard instrumentation interfaces.

The SDK and exporters determine how the generated information is processed and where it is delivered.

This separation can reduce migration costs and improve architectural flexibility.

However, vendor neutrality does not guarantee that changing observability platforms will require no configuration changes.

Different platforms may have different query languages, storage models, dashboards, alerting mechanisms and supported capabilities.

## 5. OpenTelemetry Architecture

An OpenTelemetry architecture generally contains several cooperating components.

```text
Application
     |
     v
OpenTelemetry API
     |
     v
OpenTelemetry SDK
     |
     v
Processors and Exporters
     |
     v
OpenTelemetry Collector (optional)
     |
     v
Observability Backend
```

Understanding the responsibility of each component is essential.

### OpenTelemetry API

The API provides the interfaces that instrumentation code uses.

For example, application code can obtain a tracer and create a span representing a payment operation.

The API defines how instrumentation interacts with telemetry mechanisms.

It does not independently provide a complete telemetry processing infrastructure.

### OpenTelemetry SDK

The SDK provides the implementation behind the API.

It is responsible for coordinating mechanisms such as:

- Telemetry processing.
- Context management.
- Sampling.
- Resource configuration.
- Exporting recorded information.

When an SDK or provider has not been configured, instrumentation API calls may effectively perform no meaningful recording.

This design allows reusable libraries to include OpenTelemetry instrumentation without forcing consuming applications to adopt a particular SDK configuration.

### Processors

Processors operate on telemetry before it is exported.

Depending on the signal and implementation, processors can:

- Group telemetry into batches.
- Filter observations.
- Modify attributes.
- Coordinate export operations.

Batching is particularly useful because sending individual network requests for every span could introduce unnecessary overhead.

### Exporters

Exporters are responsible for delivering telemetry to a destination.

Examples include exporting traces to a collector, writing telemetry to the console or transmitting information directly to a compatible observability backend.

The exporter determines how recorded information leaves the application.

## 6. Understanding Traces

A trace represents the execution journey of a logical operation.

For example, when a customer completes a booking, the trace may represent the entire booking request.

The trace provides a relationship between the operations involved in completing that request.

```text
Complete Booking
       |
       +-- Validate Passenger Information
       |
       +-- Check Flight Availability
       |
       +-- Authorize Payment
       |
       +-- Confirm Reservation
```

All these operations may belong to the same trace.

A trace is identified by a Trace ID.

The Trace ID makes it possible to associate operations that belong to the same execution journey, even when they execute in different services.

Without this relationship, developers may observe many independent operations without knowing whether they are associated with the same request.

## 7. Understanding Spans

A span represents a particular unit of work within a trace.

For example:

- Executing a database query.
- Calling an inventory service.
- Rendering a Server Component.
- Processing a payment.
- Validating a reservation.

Each span contains contextual information about the operation.

Typical span information includes:

| Property | Responsibility |
|---|---|
| Trace ID | Identifies the trace to which the span belongs. |
| Span ID | Identifies the individual span. |
| Parent Span ID | Identifies the parent operation, when one exists. |
| Name | Describes the recorded operation. |
| Start Time | Indicates when execution began. |
| End Time | Indicates when execution finished. |
| Attributes | Additional contextual information. |
| Events | Significant occurrences during execution. |
| Status | Indicates the recorded execution outcome. |

The trace represents the broader operation.

Spans represent its individual components.

## 8. Parent and Child Spans

Spans can form hierarchical relationships.

Consider a checkout operation.

```text
Trace: Checkout Request

checkout.process                 650 ms
|
+-- inventory.lookup             120 ms
|
+-- payment.authorize            440 ms
|
+-- reservation.confirm           60 ms
```

The `checkout.process` span represents the overall operation.

The remaining spans represent operations performed within it.

Each child span shares the same Trace ID as its parent but has its own Span ID.

The Parent Span ID connects the child to the operation responsible for initiating it.

A root span does not have a parent span within the trace.

This hierarchy allows engineers to inspect the execution flow and identify expensive operations.

In this example, payment authorization occupies the largest portion of the checkout duration.

It is important to understand that child span durations should not automatically be added together to calculate total request duration.

Some operations may execute concurrently, while nested spans may represent the same elapsed time from different perspectives.

The root span duration represents the measured elapsed time of the overall operation.

## 9. Span Attributes

Attributes provide additional information about a span.

For example, a payment authorization span may contain information such as:

- Payment method.
- Transaction currency.
- Payment provider.
- Business outcome.
- Environment.

Attributes are represented as key-value pairs.

They allow engineers to filter and investigate operations based on specific characteristics.

For example, an engineering team might discover that payment authorization is slower for one payment method than for others.

Attributes make this analysis possible without requiring a separate span name for every payment method.

Span names should generally remain stable and describe the operation.

For example:

`payment.authorize`

The payment method or provider should normally be represented through attributes rather than dynamically generating a unique span name.

Sensitive information such as credit card numbers and authentication credentials must not be included in attributes.

## 10. Span Events

Span events represent meaningful occurrences during the lifetime of a span.

Consider a payment authorization operation that performs a retry.

```text
payment.authorize
       |
       +-- Request started
       |
       +-- Retry scheduled
       |
       +-- Provider responded
       |
       +-- Operation finished
```

The retry can be represented as a span event.

Unlike attributes, which describe the span more generally, events describe occurrences associated with particular moments during execution.

An attribute might identify the payment provider.

A span event might indicate that a request to that provider required a retry.

Events provide additional context without necessarily introducing separate spans for every small occurrence.

## 11. Span Status

A span can contain information about its execution status.

OpenTelemetry defines three span status values.

| Status | Meaning |
|---|---|
| UNSET | No explicit status has been assigned. |
| OK | The operation has explicitly been marked successful. |
| ERROR | The operation has been marked as unsuccessful. |

Successful operations commonly retain the default UNSET status.

When an unexpected exception occurs, instrumentation can explicitly assign ERROR status and record appropriate diagnostic information.

However, technical failures and business outcomes should be distinguished.

For example, a payment provider may successfully process a request and return a normal response indicating that a card was declined.

The payment was not approved, but the communication with the provider may have completed correctly.

Depending on the meaning of the span and the applicable semantic conventions, a declined payment can be represented as a business outcome attribute rather than automatically being treated as a technical exception.

Clear status definitions are essential for avoiding misleading operational metrics.

## 12. Span Kinds

Span kinds describe the role that an operation plays within a system.

| Span Kind | Responsibility |
|---|---|
| SERVER | Handles an incoming remote request. |
| CLIENT | Initiates an outgoing remote request. |
| INTERNAL | Represents an internal operation. |
| PRODUCER | Produces a message for asynchronous processing. |
| CONSUMER | Consumes a message from an asynchronous source. |

For example, a Next.js application calling a payment microservice may generate a CLIENT span.

The payment microservice receiving that request may generate a SERVER span.

An internal calculation performed by the payment service may generate an INTERNAL span.

These distinctions help observability systems understand communication patterns between components.

## 13. Span Context

A span context contains identifying information that allows an operation to be associated with a trace.

Its principal information includes:

- Trace ID.
- Span ID.
- Trace Flags.
- Trace State.

The Trace ID identifies the execution journey.

The Span ID identifies the current operation.

Trace Flags contain information relevant to trace processing, including sampling information.

Trace State can carry additional tracing-related information.

Context is essential because applications often execute multiple asynchronous operations concurrently.

The instrumentation system must determine which span is associated with the currently executing operation.

Otherwise, child spans could become associated with the wrong request.

OpenTelemetry provides context management mechanisms for maintaining these relationships.

## 14. Context Propagation

Context propagation allows trace information to cross execution boundaries.

Consider the following communication:

```text
Next.js Checkout
       |
       v
Payment Microservice
       |
       v
External Payment Provider
```

Each component may execute in a different process or infrastructure environment.

Local memory cannot automatically preserve the tracing context across network requests.

The context must therefore be transmitted together with the request.

The receiving service extracts the context and uses it when creating its own spans.

### Context Propagation Process

1. The Next.js application creates or receives a trace context.
2. An outgoing request is instrumented.
3. The current tracing context is injected into request metadata.
4. The receiving service extracts that context.
5. The receiving service creates a span associated with the extracted context.
6. Subsequent operations remain associated with the same trace when propagation continues correctly.

This mechanism allows independently deployed services to participate in a common distributed trace.

Supported instrumentation libraries can perform context propagation automatically.

Custom communication mechanisms may require explicit propagation.

## 15. W3C Trace Context

The W3C Trace Context standard defines a common representation for transmitting tracing information through HTTP headers.

One of its principal headers is `traceparent`.

Its general structure is:

```text
version-trace-id-parent-id-trace-flags
```

For example:

```text
00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01
```

This hypothetical header contains:

| Component | Meaning |
|---|---|
| 00 | Trace Context version. |
| 4bf92f3577b34da6a3ce929d0e0e4736 | Trace identifier. |
| 00f067aa0ba902b7 | Identifier of the upstream span. |
| 01 | Trace flags indicating that the sampled bit is set. |

The receiving service uses the information to associate its own span with the upstream operation.

Another relevant header is `tracestate`, which carries additional tracing-system information.

Applications should normally rely on established OpenTelemetry propagators rather than manually constructing or parsing these headers.

Tracing headers are not authentication mechanisms.

They must not be treated as evidence that a request is authorised or trustworthy.

## 16. Distributed Tracing

Distributed tracing combines span relationships and context propagation to observe requests across service boundaries.

Consider the following reservation architecture.

```text
Next.js Application
    |
    | Trace ID: T1
    |
    +-- Inventory Service
    |       |
    |       +-- Inventory Database
    |
    +-- Payment Service
    |       |
    |       +-- Payment Gateway
    |
    +-- Reservation Service
            |
            +-- Reservation Database
```

When the involved components support tracing and propagate context correctly, their spans can share the same Trace ID.

An observability backend can reconstruct the relationships between these operations.

For example, engineers may discover that the inventory service responds quickly while the payment service spends several seconds waiting for its external provider.

This information is more useful than an isolated measurement indicating that the Next.js request was slow.

Distributed tracing is particularly valuable in:

- Microservice architectures.
- Backend-for-Frontend architectures.
- Distributed transactional systems.
- Applications with multiple external integrations.
- Event-driven systems.

Not every downstream service will necessarily support tracing.

If an external provider does not participate in the tracing system, the application may observe the outgoing request duration without being able to inspect the provider's internal operations.

## 17. Automatic Instrumentation

Automatic instrumentation generates telemetry for supported framework and library operations without requiring developers to manually create a span around every operation.

Next.js already contains built-in OpenTelemetry instrumentation for several framework activities.

Depending on the framework operation and configuration, these activities can include:

- Incoming requests.
- Route rendering.
- Data fetching.
- Route Handler execution.
- Other internal framework operations.

Once an appropriate OpenTelemetry provider is configured, the recorded spans can provide insight into framework execution.

Automatic instrumentation reduces implementation effort and helps establish consistent baseline visibility.

However, it does not necessarily understand the business meaning of application-specific operations.

For example, Next.js may observe that an outgoing HTTP request occurred without knowing that the request represents a flight reservation or a payment authorization.

Manual instrumentation can add this missing business context.

## 18. Manual Instrumentation

Manual instrumentation allows developers to create telemetry for specific application operations.

For example, an airline payment service may create a custom span named:

`payment.authorize`

The span can describe information such as the selected payment method, the provider and the operation outcome.

The OpenTelemetry JavaScript API provides a tracer for creating spans.

A tracer can be obtained using:

`trace.getTracer()`

The tracer name identifies the instrumentation scope, such as an application module or library.

It should not be confused with the service name used to identify the deployed application.

### startSpan

The `startSpan` method creates a span without automatically making that span the active context for subsequent code.

This can be useful when context relationships need to be managed explicitly.

### startActiveSpan

The `startActiveSpan` method creates a span and invokes a callback with the span active in the current execution context.

With suitable context management configured, operations instrumented inside that callback can become children of the active span.

This is particularly convenient when instrumenting asynchronous business operations.

For example:

```text
Incoming Request Span
         |
         v
Custom Checkout Span
         |
         +-- Inventory Request Span
         |
         +-- Payment Request Span
```

The custom checkout span provides business context to the framework-generated operations.

### Ending a Span

A span must be ended when its associated operation finishes.

For asynchronous operations, this usually involves a `try-catch-finally` structure.

The business result is returned normally.

Unexpected failures can be recorded and then propagated.

The span is ended inside the `finally` block.

This ensures that both successful and unsuccessful executions produce complete span lifecycles.

See the manual instrumentation examples in `examples.ts`.

## 19. Metrics and Logs in OpenTelemetry

Although distributed tracing is a major capability of OpenTelemetry, the framework also supports metrics and logs.

### Metrics

The OpenTelemetry Metrics API provides instruments for recording numerical observations.

Examples include:

- Counters for completed operations.
- Histograms for operation durations.
- Observable gauges for current resource usage.

For example, a payment service may record the total number of successful payment authorizations and a distribution of payment processing durations.

Metrics are useful for identifying system-wide trends and generating operational alerts.

They complement traces, which provide details about particular execution journeys.

### Logs

OpenTelemetry also provides mechanisms for processing and exporting log records.

Logs can be associated with trace context, allowing engineers to identify messages related to a particular execution journey.

For example, a payment failure log can contain the Trace ID associated with the checkout request.

This makes it easier to navigate between logs and traces in a compatible observability backend.

Configuring tracing does not automatically guarantee that every application log or metric will be collected.

Each signal requires an appropriate provider, instrumentation and export pipeline.

## 20. Resources and Semantic Conventions

A resource describes the entity producing telemetry.

For example, telemetry may originate from:

- A Next.js application.
- An inventory microservice.
- A payment service.
- A particular service instance.

Resource attributes can identify characteristics such as the service name and deployment environment.

This information allows observability systems to distinguish telemetry produced by different applications.

Semantic conventions establish common naming and meaning for telemetry attributes.

For example, HTTP instrumentation can use established attribute conventions for request methods, response status codes and route patterns.

Without consistent conventions, different services might describe the same information using incompatible attribute names.

Standardised attributes improve interoperability and simplify investigation.

Applications can also define custom business attributes when no suitable standard attribute exists.

## 21. Sampling

High-traffic applications can generate significant amounts of tracing data.

Collecting and storing every trace may become expensive.

Sampling controls which traces or spans are retained for further processing and export.

The objective is to balance observability coverage against execution, network and storage costs.

### Head Sampling

Head sampling makes a recording decision early in the trace lifecycle.

For example, an application may retain approximately 10% of its traces using a consistent probability-based strategy.

This approach reduces the volume of telemetry before the complete execution journey has finished.

Its principal limitation is that the final outcome is not yet known.

A trace that is not selected may later contain an important error or performance problem.

### Tail Sampling

Tail sampling evaluates a trace after all or most of its relevant spans have been collected.

This allows decisions based on information such as:

- Total execution duration.
- Presence of errors.
- Particular service attributes.
- Unexpected execution patterns.

For example, an organisation may configure its telemetry infrastructure to retain traces containing payment service errors while sampling ordinary successful requests.

Tail sampling offers more flexibility but requires additional infrastructure, memory and processing capacity.

It cannot recover telemetry that was already discarded earlier in the pipeline.

| Aspect | Head Sampling | Tail Sampling |
|---|---|---|
| Decision timing | Early in execution | After collecting most trace information |
| Information available | Limited initial context | More complete trace context |
| Implementation cost | Generally lower | Generally higher |
| Error-based retention | Limited | More flexible |

Sampling strategies should be selected according to operational requirements rather than simply attempting to minimise telemetry volume.

Telemetry is not an authoritative financial or transaction audit record.

Sampling operational traces must never cause authoritative booking or payment records to be discarded.

## 22. OpenTelemetry Protocol (OTLP)

OTLP is a protocol designed for exchanging OpenTelemetry data between compatible components.

For example, an application may use OTLP to transmit recorded traces to an OpenTelemetry Collector.

OTLP supports transports based on:

- gRPC.
- HTTP.

It defines how telemetry information is encoded and exchanged.

Its responsibility differs from context propagation.

Context propagation carries tracing identifiers alongside an application request.

OTLP transports the recorded telemetry itself.

Consider the following distinction:

```text
Business Communication:

Next.js Application
       |
       | HTTP request with trace context
       v
Payment Service


Telemetry Communication:

Next.js Application and Payment Service
       |
       | OTLP telemetry
       v
OpenTelemetry Collector
```

The first communication exists to complete the business operation.

The second communication exists to observe the operation.

Separating these responsibilities is an important architectural principle.

## 23. OpenTelemetry Collector

The OpenTelemetry Collector is an independently operated telemetry component.

Its primary responsibility is receiving, processing and exporting telemetry.

Its architecture consists of three principal pipeline stages.

```text
Application Telemetry
         |
         v
     Receivers
         |
         v
     Processors
         |
         v
     Exporters
         |
         v
Observability Backend
```

### Receivers

Receivers accept telemetry from compatible sources.

For example, an OTLP receiver can accept tracing data exported by a Next.js application.

### Processors

Processors transform or manage telemetry before delivery.

They may perform operations such as:

- Batching.
- Filtering.
- Attribute transformation.
- Sampling.
- Resource management.

### Exporters

Exporters deliver the processed information to configured destinations.

For example, traces may be exported to a tracing backend while metrics are exported to a metrics platform.

The Collector allows organisations to centralise many telemetry-related responsibilities outside individual applications.

It is particularly useful when multiple services need to share consistent telemetry processing policies.

However, a Collector is not mandatory.

An application can also export telemetry directly to a compatible observability backend.

The appropriate architecture depends on the scale and requirements of the system.

## 24. OpenTelemetry Integration in Next.js

Next.js supports OpenTelemetry instrumentation through its server instrumentation lifecycle.

The integration begins with the `instrumentation.ts` file studied in the previous collection.

This file allows the application to initialise an OpenTelemetry provider when a new server instance starts.

Next.js provides the `@vercel/otel` package as a simplified integration option.

The package helps configure the OpenTelemetry infrastructure without requiring developers to manually initialise every component.

For a future manual integration, the installation command based on the Next.js guide would be:

```bash
npm install @vercel/otel @opentelemetry/api @opentelemetry/api-logs @opentelemetry/sdk-logs @opentelemetry/instrumentation
```

This command is included exclusively for educational reference.

Do not execute it in this learning collection.

The installed package versions must be mutually compatible.

### registerOTel

The `registerOTel` function initializes OpenTelemetry using the application's instrumentation entry point.

Its configuration can identify the application through a service name.

For example, an airline reservation frontend could use:

`reservation-web`

A payment microservice could use:

`payment-service`

These names help distinguish telemetry associated with different services.

After the provider has been initialized, framework-generated and manually created spans can participate in the configured tracing pipeline.

Custom request-related spans should be created while handling the relevant request.

Creating a span during application startup does not automatically associate it with a future request trace.

## 25. Manual SDK Configuration

The simplified `@vercel/otel` integration is not the only way to configure OpenTelemetry.

Applications requiring more control can initialize SDK components directly.

Manual configuration may be appropriate when an organisation needs:

- Custom exporters.
- Specialised sampling strategies.
- Custom span processors.
- Explicit resource configuration.
- Fine-grained telemetry pipeline control.

The Node.js SDK provides functionality specifically designed for Node.js environments.

It must not be imported unconditionally into code that can also execute in the Edge Runtime.

When using runtime-specific SDKs, Next.js instrumentation should load the appropriate implementation conditionally.

This relates directly to the runtime-specific instrumentation mechanisms studied in the previous collection.

The simplified integration is generally easier to introduce, while manual configuration offers more control at the cost of additional implementation and maintenance responsibility.

## 26. Practical Analysis of a Reservation Trace

Consider the following hypothetical checkout trace.

| Operation | Duration |
|---|---:|
| Checkout request | 650 ms |
| Inventory request | 120 ms |
| Inventory processing | 105 ms |
| Payment request | 440 ms |
| Payment processing | 405 ms |
| Reservation confirmation | 60 ms |

The checkout request is the parent operation.

Inventory processing occurs within the inventory request.

Payment processing occurs within the payment request.

The payment request occupies the largest portion of the measured checkout duration.

The associated child span suggests that much of that time was spent processing the payment service operation.

However, this observation does not automatically prove the root cause.

The payment service could be waiting for another dependency, processing expensive business logic or experiencing infrastructure limitations.

Additional spans, metrics and logs would help refine the investigation.

The example demonstrates how a trace can guide engineering analysis towards the most relevant part of the system.

## 27. Performance and Security Considerations

OpenTelemetry introduces additional processing and infrastructure requirements.

Potential costs include:

- Context management.
- Span creation.
- Attribute processing.
- Memory usage.
- Telemetry serialization.
- Network transmission.
- Storage.

Instrumentation should focus on meaningful operations rather than indiscriminately creating spans for every function.

High-cardinality attributes also require particular attention.

For example, assigning unique transaction identifiers as metric dimensions may create an excessively large number of metric time series.

Such identifiers may have different implications when used in traces, but their usefulness and privacy requirements must still be evaluated.

Sensitive information should not be included in telemetry.

Examples include:

- Authentication tokens.
- Credit card numbers.
- Security codes.
- Passwords.
- Passport information.
- Private reservation details.

Exception messages and stack traces may also contain sensitive information and should be evaluated before export.

Telemetry configuration should support appropriate access controls, filtering and retention policies.

## 28. Manual Integration of the Examples

The `examples.ts` file contains two categories of examples.

### Dependency-Free Examples

These examples represent hypothetical trace and span information using TypeScript.

They demonstrate:

- Parent-child relationships.
- Trace identification.
- Operation durations.
- Basic bottleneck identification.

They do not implement the OpenTelemetry SDK or generate real distributed traces.

### OpenTelemetry API Examples

These examples demonstrate the actual OpenTelemetry API and Next.js integration.

They remain inside comments because this learning collection does not install additional dependencies.

To integrate them into an existing application in the future:

1. Install compatible OpenTelemetry dependencies in that application.
2. Initialize the chosen provider through `instrumentation.ts`.
3. Place custom instrumentation in the appropriate business modules.
4. Configure telemetry export to a suitable destination.
5. Verify that generated spans contain the expected context.
6. Ensure that sensitive information is excluded.

A Collector can be configured separately when the architecture requires one.

No installation, provider initialization or telemetry transmission occurs automatically in this collection.

## 29. Advantages and Limitations

### Advantages

- Standardised instrumentation interfaces.
- Reduced dependency on proprietary monitoring APIs.
- Distributed request visibility.
- Improved correlation between telemetry signals.
- Support for multiple observability backends.
- Better investigation of performance bottlenecks.
- Flexible telemetry processing and export architecture.

### Limitations

- Additional instrumentation and infrastructure complexity.
- Runtime and dependency compatibility considerations.
- Increased processing, network and storage costs.
- Potential loss of information through sampling.
- Requirement for appropriate telemetry configuration.
- Incomplete traces when downstream systems do not support propagation.
- Privacy and data governance responsibilities.

OpenTelemetry provides powerful observability capabilities, but its effectiveness depends on meaningful instrumentation and correctly designed telemetry pipelines.

## 30. Summary

OpenTelemetry provides standard mechanisms for instrumenting applications and producing telemetry.

Its architecture separates instrumentation interfaces from telemetry processing, collection and export.

Traces and spans describe execution journeys and individual operations. Context propagation connects these operations across service boundaries, enabling distributed tracing.

Next.js provides built-in framework instrumentation and supports OpenTelemetry initialization through its server instrumentation file.

Custom spans allow developers to introduce business-specific context that automatic instrumentation cannot necessarily provide.

The OpenTelemetry Collector can centralise telemetry processing and distribution, while sampling helps manage data volume and operational costs.

Together, these capabilities help engineering teams understand complex application behaviour and investigate production problems without unnecessarily coupling business logic to a particular observability provider.