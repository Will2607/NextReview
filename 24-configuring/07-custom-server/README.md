
# Custom Server in Next.js

## 1. Introduction

Next.js provides an integrated server capable of handling application routes, rendering pages, processing API requests, and serving application resources.

For most applications, this integrated infrastructure provides the functionality required to build and deploy a complete web application.

However, some organizations may have technical requirements that cannot be satisfied entirely through the framework's existing server and routing capabilities.

For example, an enterprise application might need to integrate Next.js into an existing Node.js HTTP server or participate in a specialized server lifecycle managed by an internal infrastructure platform.

Next.js provides a Custom Server mechanism for these situations.

A Custom Server allows developers to take control of the HTTP server while delegating appropriate requests to Next.js.

The main objective is not to replace the framework's application architecture, but to obtain additional control over the infrastructure responsible for receiving and processing requests.

## 2. The Built-in Next.js Server

By default, Next.js provides its own server infrastructure.

During development, the application can use:

    next dev

For a conventional Node.js production deployment, the application can use:

    next start

The production server operates using an application that has already been built.

The integrated server is responsible for coordinating framework functionality such as:

- File-based routing.
- Server-side rendering.
- Static resource delivery.
- Route Handlers.
- Server Actions.
- React Server Components.
- Framework-managed caching.
- Application navigation.

The standard architecture can be represented as follows:

    Browser
       |
       v
    Next.js Integrated Server
       |
       +-- Application Router
       |
       +-- Rendering Infrastructure
       |
       +-- Route Handlers
       |
       +-- Static Resources
       |
       v
    HTTP Response

Developers generally do not need to implement the underlying HTTP server manually.

Next.js abstracts those infrastructure responsibilities so that developers can concentrate on application functionality.

## 3. What Is a Custom Server?

A Custom Server is an application-managed HTTP server that integrates Next.js programmatically.

Rather than relying exclusively on the server created by the framework, developers establish their own server entry point and determine how incoming requests are handled.

Next.js remains responsible for processing requests that are delegated to it.

The architecture becomes:

    Browser
       |
       v
    Custom Node.js HTTP Server
       |
       +-- Custom Infrastructure Logic
       |
       +-- Next.js Request Handler
                  |
                  v
           Application Router
                  |
                  v
           Application Response

The Custom Server becomes the entry point through which HTTP traffic reaches the application.

This allows developers to introduce infrastructure behaviour before a request is processed by Next.js.

However, additional control also introduces additional responsibilities.

The development team becomes responsible for maintaining the custom entry point and ensuring that its behaviour remains compatible with the framework.

## 4. Custom Server vs Existing Backend

A Custom Server should not be confused with an independent backend application.

Consider a digital banking platform with:

- A Next.js frontend application.
- A Java-based account management service.
- A Node.js payment service.
- An authentication service.

The architecture may look like:

    Browser
       |
       v
    Next.js Application
       |
       +-- Account Service
       |
       +-- Payment Service
       |
       +-- Authentication Service

Next.js can communicate with these services using HTTP or other supported integration mechanisms.

This does not require a Custom Server.

The backend services remain independent applications.

A Custom Server instead changes the HTTP entry point of the Next.js application itself.

| Concept | Responsibility |
| --- | --- |
| Integrated Next.js server | Receives and processes Next.js application requests. |
| Custom Server | Provides an application-managed HTTP entry point around Next.js. |
| Independent backend | Provides separate business services or APIs. |
| Reverse proxy | Receives external traffic and forwards requests to application servers. |

This distinction is important because organizations may already have complex backend infrastructure without requiring any modifications to the Next.js server.

## 5. When Should a Custom Server Be Used?

A Custom Server should be considered when a genuine infrastructure requirement cannot be implemented adequately through the framework's existing capabilities.

Potential scenarios include:

- Embedding Next.js into an existing Node.js HTTP server.
- Participating in specialized HTTP server lifecycle management.
- Supporting infrastructure-level request processing required by an existing platform.
- Integrating protocol or connection-handling capabilities that require ownership of the underlying server.

For example, an organization might already have an internal Node.js hosting platform where application modules must be registered within a shared HTTP server.

Instead of creating a completely independent Next.js server, the organization may need to integrate Next.js programmatically into that platform.

This could justify a Custom Server.

However, requirements such as authentication, API endpoints, request logging, redirects, or response headers do not automatically justify one.

Next.js already provides mechanisms that can address many of these requirements.

The decision should begin with the business or infrastructure problem rather than with the desire to implement a custom server.

## 6. Alternatives to a Custom Server

Before introducing a Custom Server, developers should evaluate the mechanisms already available in Next.js.

| Requirement | Possible alternative |
| --- | --- |
| Creating HTTP API endpoints | Route Handlers. |
| Processing requests before rendering | Proxy. |
| Redirecting requests | Redirect APIs or Next.js configuration. |
| Rewriting application routes | Next.js rewrites. |
| Adding common response headers | Next.js headers configuration. |
| Recording application telemetry | Instrumentation and OpenTelemetry. |
| Communicating with external services | Server-side data fetching. |
| Performing server-side mutations | Server Actions. |
| Handling TLS or infrastructure traffic policies | Reverse proxy or load balancer. |

These mechanisms have already been studied in previous sections of the roadmap.

Using framework-provided functionality generally reduces implementation complexity and makes the application easier to maintain.

A Custom Server becomes appropriate when the alternatives do not satisfy the actual requirement.

## 7. Node.js HTTP Server

A Custom Server can be implemented using the HTTP server capabilities provided by Node.js.

Node.js includes the `node:http` module, which exposes functionality for creating HTTP servers.

The `createServer()` function creates a server that can process incoming HTTP requests.

For each request, Node.js provides two principal objects.

### 7.1. IncomingMessage

The incoming request contains information such as:

- HTTP method.
- Requested URL.
- HTTP headers.
- Request body stream.
- Connection-related information.

This allows the server to determine what the client is requesting.

### 7.2. ServerResponse

The response object allows the application to:

- Set status codes.
- Configure response headers.
- Write response content.
- Complete the HTTP response.

Unlike the Web Request and Response APIs used by App Router Route Handlers, these objects represent Node.js's native HTTP interfaces.

Understanding this distinction is important when working directly with the underlying server.

## 8. Initializing Next.js Programmatically

Next.js provides a programmatic initialization function.

Instead of starting the framework exclusively through its command-line interface, a Custom Server can initialize it through the `next()` function.

This function accepts configuration options that describe the application's execution environment.

Relevant options include:

| Option | Responsibility |
| --- | --- |
| `dev` | Determines whether Next.js operates in development mode. |
| `dir` | Specifies the Next.js project directory. |
| `hostname` | Describes the hostname behind which the application operates. |
| `port` | Describes the application server port. |
| `httpServer` | Allows an existing Node.js HTTP server to be supplied. |
| `conf` | Provides framework configuration programmatically. |
| `turbopack` | Controls Turbopack usage in the supported integration. |

The returned application object provides the mechanisms required to prepare Next.js and delegate requests to it.

Initializing Next.js programmatically does not eliminate the need for the application's existing routes, components, layouts, or configuration.

It changes how the framework is started and connected to the HTTP infrastructure.

## 9. Preparing the Application

The Next.js application must be prepared before it begins handling incoming HTTP requests.

The `app.prepare()` method performs the asynchronous initialization required by the framework.

Preparing the application before accepting traffic helps prevent requests from reaching an incompletely initialized application.

The startup sequence can be represented as follows:

    Custom Server Entry Point
               |
               v
    Initialize Next.js Application
               |
               v
         app.prepare()
               |
               v
    Obtain Request Handler
               |
               v
    Start Listening for Requests

If application preparation fails, the HTTP server should not report that the application is ready to accept traffic.

Startup failures should be handled explicitly rather than ignored.

This is particularly important in environments where orchestration systems monitor application availability.

## 10. The Next.js Request Handler

The `app.getRequestHandler()` method returns a function responsible for delegating HTTP requests to Next.js.

When the Custom Server receives a request, it can forward the corresponding Node.js request and response objects to this handler.

Conceptually:

    Incoming HTTP Request
              |
              v
         Custom Server
              |
              v
    Next.js Request Handler
              |
              v
       Framework Routing
              |
              v
       Application Response

This allows Next.js to continue processing its application routes normally.

For example, the following application routes may still be handled by Next.js:

    /accounts
    /transactions
    /bookings
    /api/payments

The Custom Server does not need to manually implement every application route.

Its main responsibility is to perform the additional infrastructure behaviour and forward the remaining requests to the framework.

## 11. Request Lifecycle

A Custom Server provides control over the lifecycle of incoming HTTP requests.

A possible processing sequence is:

    1. Client sends an HTTP request.
                  |
                  v
    2. Node.js receives the request.
                  |
                  v
    3. Custom server evaluates the request.
                  |
          +-------+-------+
          |               |
          v               v
    Custom Response    Next.js Handler
          |               |
          |               v
          |        Framework Processing
          |               |
          +-------+-------+
                  |
                  v
    4. HTTP response is completed.

For example, a Custom Server may recognize an infrastructure-specific diagnostic endpoint and respond directly.

All other requests can be delegated to Next.js.

The important principle is that every request must have a clearly defined processing path.

A request should not receive multiple independent responses from different handlers.

Once the Custom Server completes a response directly, it should not delegate that same request to Next.js.

Similarly, after delegating a request to Next.js, the Custom Server should allow the framework to complete its response.

## 12. Custom Routing

Custom routing allows the server to process selected HTTP paths before delegating other requests to Next.js.

For example, an enterprise hosting platform might require a process-level health endpoint.

The server could handle:

    GET /healthz

directly, while allowing Next.js to process other application routes.

The resulting architecture would be:

    Incoming Request
           |
           v
    Is it /healthz?
           |
      +----+----+
      |         |
     Yes        No
      |         |
      v         v
    Custom    Next.js
    Response  Handler

This example demonstrates how request interception works.

However, a health endpoint alone does not necessarily require a Custom Server.

A Route Handler may be sufficient when the endpoint does not require independent HTTP infrastructure behaviour.

Custom routing should be limited to requirements that genuinely belong at the server infrastructure level.

Duplicating application routing logic inside the Custom Server would make the application's route architecture harder to understand and maintain.

## 13. Infrastructure-Level Request Processing

An application-managed server can introduce infrastructure logic before passing requests to Next.js.

For example:

- Generating request correlation identifiers.
- Applying infrastructure-specific response headers.
- Recording request duration.
- Evaluating process availability.
- Integrating with existing server-level monitoring systems.

Consider a banking application receiving requests from multiple client devices.

A correlation identifier may help associate server logs with a particular HTTP request.

The Custom Server could generate the identifier, attach it to the response headers, and delegate the request to Next.js.

An important implementation detail is that response headers owned by the Custom Server should be configured before calling the Next.js request handler.

Next.js may begin sending the HTTP response while processing the request.

After response headers have been sent, they cannot be reliably modified.

For response-based instrumentation, the server can observe response lifecycle events rather than attempting to change the completed response.

However, telemetry should avoid recording sensitive request bodies, authentication credentials, or personal information unnecessarily.

## 14. Error Handling

Owning the HTTP server introduces additional error-handling responsibilities.

Potential errors include:

- Next.js initialization failures.
- Invalid server configuration.
- Port conflicts.
- Request-processing failures.
- Infrastructure integration failures.
- Connection termination.

These failures may occur at different stages.

### 14.1. Startup errors

Startup errors occur before the application successfully begins accepting requests.

For example, the server may fail to bind to its configured port.

The application should report the failure and avoid presenting itself as successfully initialized.

### 14.2. Request errors

Request errors occur while processing an incoming HTTP request.

If an unexpected error escapes the Next.js request handler, the Custom Server may need to complete the response using an appropriate generic error message.

However, the server must first determine whether response headers or content have already been sent.

If the response has already started, attempting to send a completely new HTTP response can create additional failures.

Depending on the circumstances, terminating an incomplete connection may be more appropriate than attempting to write a second response.

### 14.3. Security considerations

Production error responses should avoid exposing internal implementation details.

Sensitive configuration, stack traces, and infrastructure information should not be returned indiscriminately to clients.

Detailed diagnostic information should be handled through controlled application logging and monitoring systems.

## 15. Environment Configuration

Custom Servers commonly require configuration values describing their execution environment.

Examples include:

- Server hostname.
- Server port.
- Application execution mode.
- Shutdown timeout.

These values can be supplied through environment variables.

For example:

    HOST=127.0.0.1
    PORT=3000
    NODE_ENV=development

The Custom Server should validate these values before using them.

For instance, the port number must be convertible into a supported numeric value.

A locally bound server may listen on a loopback address, while a containerized application may require a different binding configuration.

The correct network configuration depends on the application's deployment architecture.

This directly relates to the Environment Variables topic studied previously.

Because the custom entry point executes outside the normal Next.js compilation process, developers should also understand when its environment variables become available.

Values needed before Next.js initialization should be supplied by the execution environment or loaded explicitly through an appropriate mechanism.

## 16. Graceful Shutdown

Production applications may need to stop for several reasons:

- Infrastructure maintenance.
- Application deployment.
- Container replacement.
- Server restarts.
- Operational scaling.

Immediately terminating the process can interrupt requests that are currently being processed.

Graceful shutdown is an approach that attempts to stop the server in a controlled manner.

A simplified shutdown sequence is:

    Shutdown Signal
          |
          v
    Stop Accepting New Connections
          |
          v
    Allow Active Requests to Complete
          |
          v
    Release Application Resources
          |
          v
    Terminate Process

Node.js provides the `server.close()` method to stop accepting new connections and allow relevant existing HTTP requests to complete.

Applications commonly respond to signals such as:

- `SIGTERM`
- `SIGINT`

A shutdown policy may also introduce a maximum waiting time.

Without a timeout, long-running requests or persistent connections could prevent the server from terminating within the expected deployment window.

However, graceful HTTP server shutdown is only one part of complete application shutdown.

An application may also need to release:

- Database connections.
- Message broker subscriptions.
- Telemetry resources.
- Background workers.
- Persistent or upgraded connections.

A production shutdown implementation must account for the resources actually owned by the application.

## 17. Health Checks and Server Availability

Infrastructure platforms frequently use health checks to evaluate application availability.

Two concepts are particularly relevant.

### Liveness

A liveness check determines whether the application process is alive and capable of responding.

For example, a simple HTTP endpoint may respond with a successful status code.

### Readiness

A readiness check determines whether the application is ready to receive normal traffic.

An application may be alive but temporarily unable to serve business requests.

For example, the process may still be initializing a required database connection.

The distinction is important:

    Application Process Alive
               |
               v
        Liveness: Healthy


    Application Dependencies Ready
               |
               v
        Readiness: Healthy

A simple HTTP response does not prove that every application dependency is available.

A production readiness check must reflect the actual requirements for accepting traffic.

Health endpoints should also avoid exposing unnecessary infrastructure information.

## 18. Custom Server Compilation

An important characteristic of a Custom Server is that its entry point is not compiled and bundled automatically by the normal Next.js application compilation process.

For example, a custom `server.mjs` file executes directly in Node.js.

Therefore, its implementation must be compatible with the selected Node.js runtime.

If a project chooses to implement its custom entry point using TypeScript, it must ensure that the execution environment can run that TypeScript source or that an independent compilation process produces compatible JavaScript.

Developers should not assume that `next build` automatically compiles every custom infrastructure file.

The production deployment must contain the custom entry point and its required dependencies.

## 19. Running a Custom Server

When using a Custom Server, the application requires an explicit startup strategy.

An existing application could use a JavaScript entry point such as:

    server.mjs

A development execution could conceptually use:

    NODE_ENV=development node server.mjs

A production execution could conceptually use:

    NODE_ENV=production node server.mjs

These examples use shell-style environment variable assignment.

The production application must already have a compatible Next.js build available.

The project's scripts may be adapted to expose these operations consistently.

However, the precise startup approach depends on the operating system, deployment infrastructure, and project configuration.

The commands are provided only as integration references.

No server needs to be executed for this standalone learning collection.

## 20. Deployment Implications

A Custom Server changes the way an application is started and hosted.

Instead of relying entirely on the framework's standard startup mechanism, the deployment environment must execute the application's custom server entry point.

This may introduce additional responsibilities involving:

- Packaging the custom server file.
- Managing runtime dependencies.
- Configuring process startup.
- Handling shutdown signals.
- Monitoring process availability.
- Managing network configuration.

Managed hosting platforms may not support arbitrary custom HTTP server processes.

Therefore, deployment compatibility should be evaluated before adopting this architecture.

### Standalone output

Next.js supports a standalone output mode that generates a minimal server and collects files required for a production deployment.

However, the official Custom Server mechanism and the generated standalone server are distinct approaches.

Next.js's standalone output does not automatically trace Custom Server entry-point files.

The official documentation states that the standalone output mode and the Custom Server approach cannot be used together as supported deployment mechanisms.

Consequently, a project using a Custom Server should not assume that enabling standalone output automatically packages and executes its custom entry point.

## 21. Reverse Proxy vs Custom Server

A reverse proxy is infrastructure that receives client requests and forwards them to one or more application servers.

For example:

    Internet
       |
       v
    Reverse Proxy
       |
       v
    Next.js Server

A reverse proxy may handle infrastructure concerns such as:

- TLS termination.
- Traffic distribution.
- Request size restrictions.
- Connection policies.
- Rate limiting.
- Load balancing.

A Custom Server instead controls the application-level HTTP entry point.

The two concepts can coexist, but they solve different problems.

For self-hosted Next.js applications, the official documentation recommends using an appropriate reverse proxy in front of the application server rather than exposing the server directly to external traffic.

A Custom Server should not be introduced simply to duplicate responsibilities that are more appropriately handled by infrastructure.

## 22. Advantages and Limitations

A Custom Server provides advantages when a genuine infrastructure requirement exists.

These include:

- Greater control over the HTTP entry point.
- Integration with existing Node.js server infrastructure.
- Customized server lifecycle management.
- Infrastructure-specific request processing.
- Additional control over server-level diagnostics.

However, the approach also introduces limitations:

- Additional infrastructure code to maintain.
- Greater responsibility for HTTP error handling.
- More complex startup and shutdown management.
- Potential hosting compatibility restrictions.
- Incompatibility with the supported standalone output mechanism.
- Additional testing and deployment requirements.
- Potential changes in performance or optimization behaviour.

Developers should not assume that every framework optimization behaves identically under every custom server architecture.

At the same time, using a Custom Server does not mean that all App Router rendering and caching mechanisms are automatically disabled.

The actual behaviour should be evaluated against the framework version and deployment configuration.

## 23. Architectural Considerations

The primary architectural objective is to maintain a clear separation between infrastructure responsibilities and application responsibilities.

A possible architecture is:

    Custom HTTP Server
              |
              v
    Next.js Application
              |
              v
       Application Features
              |
              v
       Domain Services

The Custom Server should focus on concerns that genuinely belong at the HTTP infrastructure level.

It should not become a replacement for:

- App Router.
- Route Handlers.
- Server Actions.
- Domain services.
- Application authorization.
- Business logic.

For most applications, including enterprise banking platforms, airline reservation systems, and e-commerce applications, the integrated Next.js server should remain the default choice.

A Custom Server should be introduced only when the additional infrastructure control provides a clear and justified architectural benefit.

The objective is not to maximize control, but to obtain the necessary control while preserving the simplicity, reliability, and maintainability of the application.
