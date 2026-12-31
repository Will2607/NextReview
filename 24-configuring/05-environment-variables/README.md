
# Environment Variables in Next.js

## 1. Introduction

Modern applications rarely operate in a single environment.

A digital banking platform, for example, may have separate environments for local development, automated testing, staging, and production.

Each environment may require different:

- API endpoints.
- Database connections.
- Authentication credentials.
- Payment provider configurations.
- Application identifiers.
- Feature flags.
- Monitoring configurations.

Although these values may change between environments, the application's business logic should generally remain the same.

Creating separate implementations for each environment would introduce unnecessary duplication and increase maintenance complexity.

Environment variables address this problem by allowing application configuration to be supplied independently from the source code.

## 2. What Are Environment Variables?

Environment variables are named values made available to an application's execution environment.

They allow applications to obtain configuration without embedding environment-specific values directly into their implementation.

For example, an airline reservation application may communicate with different reservation services depending on where it is running.

    Development:
    https://development-api.example.com

    Staging:
    https://staging-api.example.com

    Production:
    https://api.example.com

Instead of modifying the reservation service whenever the application is deployed to another environment, the endpoint can be obtained from an environment variable named `RESERVATION_API_URL`.

The application implementation remains unchanged.

    Application Source Code
              |
              v
      Environment Variable
              |
       +------+------+ 
       |             |
       v             v
    Development   Production
       API           API

The configuration changes, but the application continues to execute the same business logic.

## 3. Configuration Separation

Separating configuration from source code is an important architectural principle.

Business logic defines what an application does.

Configuration defines the conditions under which that application operates.

For example, a payment service may be responsible for:

- Creating payment requests.
- Processing transaction responses.
- Handling provider failures.
- Mapping external responses to domain models.

However, the following values should generally be supplied through configuration:

- Payment provider endpoint.
- Provider credentials.
- Request timeout.
- Merchant identifier.

This separation makes the payment service reusable across different environments.

It also reduces the need to modify business modules whenever infrastructure or deployment requirements change.

## 4. Environment Variable Support in Next.js

Next.js provides built-in support for loading environment variables from the application's execution environment and supported `.env` files.

These values are made available through `process.env` in server-side JavaScript.

Next.js also provides a mechanism for explicitly making selected values available to client-side code through the `NEXT_PUBLIC_` prefix.

This creates an important distinction between two categories:

    Environment Variables
              |
       +------+------+
       |             |
       v             v
    Server-side    Public
    Variables      Variables

Server-side variables are intended for server-side operations.

Public variables are intended for information that can safely be exposed to browser users.

Because Next.js combines server-side and client-side execution, understanding this distinction is essential.

## 5. Environment Files

Next.js supports several environment configuration files.

Each file has a particular purpose.

| File | Responsibility |
| --- | --- |
| `.env` | Default values shared across environments. |
| `.env.local` | Local overrides, except when running in the test environment. |
| `.env.development` | Development-specific defaults. |
| `.env.development.local` | Local development-specific overrides. |
| `.env.production` | Production-specific defaults. |
| `.env.production.local` | Local production-specific overrides. |
| `.env.test` | Test-specific defaults. |
| `.env.test.local` | Local test-specific overrides. |

These files follow a key-value representation.

For example:

    PAYMENT_API_URL=https://payments.example.com
    PAYMENT_TIMEOUT_MS=5000
    NEXT_PUBLIC_APPLICATION_NAME=DigitalBank

These values are illustrative.

Environment files must be located in the root of the Next.js application, even when application source code is organized inside a `src` directory.

A possible application structure is:

    application/
    ├── src/
    │   └── app/
    ├── .env
    ├── .env.local
    ├── .env.development
    ├── next.config.ts
    └── package.json

The environment files belong to the application configuration rather than its source-code modules.

## 6. NODE_ENV

`NODE_ENV` is a conventional environment variable used by Node.js tooling and JavaScript frameworks to identify the current execution mode.

Next.js recognizes the following values:

- `development`
- `production`
- `test`

When `NODE_ENV` is not explicitly assigned, Next.js uses development mode for `next dev` and production mode for its other commands.

Testing tools commonly configure the test mode themselves.

### Application deployment environments

A business deployment environment is not necessarily the same as a framework execution mode.

For example, staging and production deployments may both execute an optimized production build.

Therefore, using a custom value such as `staging` for `NODE_ENV` is not the recommended way to distinguish deployment environments.

A separate application-specific variable can represent that distinction.

For example:

    NODE_ENV=production
    APP_ENV=staging

In this scenario:

- Next.js operates in production mode.
- The application identifies its deployment environment as staging.

It is important to understand that defining `APP_ENV=staging` does not cause Next.js to load a file named `.env.staging` automatically.

Additional deployment environments should be configured through the appropriate deployment infrastructure.

## 7. Environment Variable Load Order

Next.js may obtain the same variable from multiple sources.

When this occurs, the framework applies a defined priority order.

The following sources are evaluated from highest to lowest priority:

    1. process.env
    2. .env.[NODE_ENV].local
    3. .env.local
    4. .env.[NODE_ENV]
    5. .env

Once a value is found for a particular variable, lower-priority sources do not replace it.

The `.env.local` file is excluded when `NODE_ENV` is set to `test`.

### Practical example

Consider an application running in development with the following configuration:

    .env
    PAYMENT_TIMEOUT_MS=5000

    .env.development
    PAYMENT_TIMEOUT_MS=8000

    .env.local
    PAYMENT_TIMEOUT_MS=10000

    .env.development.local
    PAYMENT_TIMEOUT_MS=12000

If the variable is not already defined in `process.env`, Next.js resolves the value to:

    PAYMENT_TIMEOUT_MS=12000

If the operating environment supplies the following value directly:

    PAYMENT_TIMEOUT_MS=15000

That value has the highest priority.

This precedence allows applications to define shared defaults while supporting more specific environment and machine-level overrides.

## 8. Accessing Environment Variables

Server-side JavaScript can access environment variables through `process.env`.

For example:

    const paymentApiUrl = process.env.PAYMENT_API_URL;

Environment variables obtained through `process.env` are strings when present.

If a variable is unavailable, its value may be `undefined`.

This distinction is particularly important for TypeScript.

For example, a timeout configured as:

    PAYMENT_TIMEOUT_MS=5000

is initially represented as the string `"5000"`, not the number `5000`.

Similarly:

    ENABLE_CHECKOUT=false

contains the string `"false"`, not the boolean value `false`.

Applications must explicitly interpret values according to their intended data type.

Using environment variables without validating or converting them can introduce configuration-related failures.

## 9. Server-Side Environment Variables

Environment variables without the `NEXT_PUBLIC_` prefix are normally intended to remain on the server.

They are particularly useful for storing configuration such as:

- Database connection strings.
- Private API credentials.
- Authentication secrets.
- Payment provider secret keys.
- Internal service endpoints.

Consider a Next.js payment application communicating with a payment processor.

    Browser
       |
       v
    Next.js Server
       |
       | Reads PAYMENT_SECRET_KEY
       |
       v
    External Payment Provider

The browser communicates with the Next.js application.

The server obtains the private credential and communicates with the external provider.

The credential does not need to be sent to the browser.

Server Components, Route Handlers, and Server Actions may access server-side configuration when their execution context supports the required environment variables.

However, accessing a secret on the server does not automatically make every subsequent operation secure.

Developers must prevent secrets from being exposed through:

- Client Component properties.
- API responses.
- Server Action return values.
- Rendered HTML.
- Application logs.
- Error messages.

The server-side origin of a value does not protect it once the application explicitly transfers that value to the client.

## 10. Public Environment Variables

Next.js provides the `NEXT_PUBLIC_` prefix for values that are intended to be accessible from client-side code.

For example:

    NEXT_PUBLIC_APPLICATION_NAME=AetherAirways
    NEXT_PUBLIC_ANALYTICS_ID=analytics-demo

These values can be referenced in client-side code using expressions such as:

    process.env.NEXT_PUBLIC_APPLICATION_NAME

Public environment variables are appropriate for information that can safely be inspected by browser users.

Examples include:

- Application names.
- Public analytics identifiers.
- Public service endpoints.
- Public payment provider identifiers specifically designed for browser use.
- Non-sensitive interface configuration.

They must never contain server credentials or private secrets.

### Public does not mean trusted

Public configuration should not be treated as a security mechanism.

For example, a public feature flag might determine whether a payment button is displayed.

However, hiding that button does not prevent a user from attempting to access the corresponding endpoint.

The server must still independently enforce authorization and business restrictions.

## 11. Build-Time Environment Variables

A build-time environment variable is evaluated as part of the application's compilation or artifact-generation process.

Next.js statically replaces supported direct references to `NEXT_PUBLIC_` variables with their values during the production build.

This process is commonly called inlining.

For example, assume the build environment contains:

    NEXT_PUBLIC_APPLICATION_NAME=AetherAirways

The application source contains:

    const applicationName =
      process.env.NEXT_PUBLIC_APPLICATION_NAME;

During compilation, the resulting code can conceptually become:

    const applicationName = "AetherAirways";

The browser receives the generated JavaScript containing that value.

The browser is not dynamically consulting the server's environment variables every time the expression is evaluated.

### Build-time configuration and deployment

Consider a Docker image built for a staging environment.

During the build, the following value is supplied:

    NEXT_PUBLIC_API_URL=https://staging-api.example.com

The same image is subsequently deployed to production.

Changing the container's environment to:

    NEXT_PUBLIC_API_URL=https://api.example.com

does not automatically replace the value embedded in the existing client-side JavaScript.

The client bundle still contains the staging value established during compilation.

This is a significant architectural consideration when promoting a single application artifact between multiple environments.

Public values that must change between environments need either:

- An appropriately configured build for each environment.
- A public runtime configuration mechanism.

### Static references

Next.js can inline direct environment variable references.

For example:

    process.env.NEXT_PUBLIC_API_URL

Dynamic property lookup and references through a separate `process.env` object are not handled by the same static replacement mechanism.

Therefore, client-side public environment variables should be referenced explicitly using their complete names.

Developers should not assume that the browser contains a complete, dynamically populated `process.env` object.

## 12. Runtime Environment Variables

Runtime configuration refers to values obtained while the application is executing.

In Next.js, server-side code can access environment variables supplied by the deployment environment.

Consider the same application artifact deployed twice:

    Application Artifact
              |
       +------+------+
       |             |
       v             v
    Staging       Production
       |             |
       v             v
    Staging       Production
    Secrets       Secrets

When server-side configuration is evaluated at runtime, each deployment can provide its own values without requiring a different application artifact.

This model is particularly useful for containerized applications and infrastructure-managed secrets.

### 12.1. Rendering strategy affects evaluation time

An important distinction exists between server-side execution and request-time execution.

Server-side code can execute during the build when a page is prerendered.

Therefore, reading a non-public environment variable inside a Server Component does not by itself guarantee that the variable is evaluated for every incoming request.

The timing depends on:

- The rendering strategy.
- The point at which the variable is accessed.
- Module initialization.
- Application caching.
- The deployment runtime.

Next.js provides request-time mechanisms, such as `connection()`, that can defer relevant rendering work until an incoming request exists.

Reading an environment variable after this boundary allows it to be evaluated during dynamic rendering.

However, configuration stored in a module-level constant may have been evaluated earlier.

### 12.2. Runtime configuration is not a live secret-management system

Reading `process.env` during execution does not guarantee that a running server automatically receives every external configuration change.

Many deployment platforms supply environment variables when an application instance starts.

Changing configuration externally may require restarting or replacing that instance.

The exact behaviour depends on the deployment infrastructure.

## 13. Public Runtime Configuration

Sometimes browser-visible configuration must vary between deployments without rebuilding the client bundle.

For example, an application may need to display different customer support URLs depending on the deployment environment.

Using a standard `NEXT_PUBLIC_` reference would embed the configured value during compilation.

An alternative architecture is to expose a deliberately selected runtime configuration through a server-side endpoint.

    Browser
       |
       v
    Public Configuration Endpoint
       |
       v
    Server Reads Runtime Configuration
       |
       v
    Approved Public Values Returned

The endpoint might return:

- Application display name.
- Support website URL.
- Public service availability flags.

It must not return private credentials or the complete environment object.

This approach allows a deployment to supply different public settings while reusing the same application artifact.

Its limitations include:

- Additional server-side infrastructure.
- Potential network latency.
- Runtime error handling.
- Cache-management requirements.

For configuration that rarely changes, build-time public variables may be simpler.

For configuration that must differ between deployments without rebuilding, a public runtime configuration mechanism may be more appropriate.

## 14. Variable Expansion

Next.js supports referencing other variables inside environment files using the dollar-sign syntax.

This allows related configuration values to be composed rather than repeatedly defined.

For example:

    SERVICE_HOST=https://api.example.com
    SERVICE_VERSION=v1
    RESERVATION_API_URL=$SERVICE_HOST/$SERVICE_VERSION

The resulting reservation URL becomes:

    https://api.example.com/v1

This can reduce duplication when multiple service endpoints share common values.

When a dollar sign should be interpreted literally rather than as a variable reference, it must be escaped appropriately.

Variable expansion should also be used carefully when private and public configuration values coexist.

A public variable must not expand or contain a private secret, since the resulting public value could be exposed during compilation.

## 15. Environment Variable Validation

Environment variables originate outside the application's normal TypeScript type system.

A variable may be missing, incorrectly configured, or incompatible with the application's expectations.

For example, a payment service might require:

- A valid HTTPS endpoint.
- A non-empty private credential.
- A positive numeric request timeout.
- A supported application environment.

Declaring an interface for this configuration does not validate the actual environment values.

Runtime validation must be performed explicitly.

    Raw Environment Variables
              |
              v
       Runtime Validation
              |
       +------+------+
       |             |
       v             v
    Valid          Invalid
       |             |
       v             v
    Typed         Controlled
    Configuration Error

### 15.1. Fail-fast validation

Fail-fast validation means identifying invalid mandatory configuration as early as practical.

For example, if a payment credential is missing, the application should not attempt to process a payment and discover the problem after contacting the external provider.

The configuration layer can reject the missing value before the service attempts the operation.

The appropriate validation timing depends on the application's architecture.

Validating a runtime-only secret during a production build could incorrectly require that secret in an environment where it is not intended to exist.

Validation should therefore occur in the lifecycle phase where the relevant configuration is actually required.

### 15.2. Type conversion

A configuration layer should convert string values into their intended application types.

Examples include:

- Converting a timeout string into a number.
- Converting a feature flag into a boolean.
- Validating supported application environment names.
- Checking the structure of service URLs.

This prevents individual business modules from repeatedly interpreting the same configuration values.

### 15.3. Validation libraries

Environment validation can be implemented with native TypeScript and JavaScript or with a dedicated schema validation library.

For smaller applications, straightforward validation functions may be sufficient.

For larger applications with more complex configuration schemas, a dedicated validation library may improve consistency and maintainability.

Regardless of the implementation, the objective is to obtain a predictable and validated configuration object.

## 16. Centralized Configuration Architecture

Accessing environment variables throughout an application can create unnecessary duplication.

Consider a payment application where multiple services independently read and convert the same environment variables.

Each service might interpret timeout values differently or implement inconsistent missing-value validation.

A centralized configuration layer addresses this problem.

    Environment Variables
              |
              v
    Configuration Module
              |
              v
    Validated Configuration
              |
       +------+------+
       |             |
       v             v
    Payment       Booking
    Service       Service

The configuration module is responsible for:

- Reading environment variables.
- Validating required values.
- Converting values into appropriate types.
- Providing a consistent application contract.

Business modules consume the validated configuration instead of directly depending on raw environment variables.

### Server and client configuration separation

In Next.js, configuration should also respect execution boundaries.

A possible organization is:

    src/
    └── config/
        ├── server.ts
        ├── public.ts
        └── validation.ts

The server configuration module contains sensitive or server-specific values.

The public configuration module contains only explicitly approved browser-visible information.

The validation module contains reusable configuration validation logic.

Next.js supports the `server-only` import marker to help prevent server-only modules from accidentally being imported into Client Components.

However, this protection does not replace careful control over the data returned by server-side code.

## 17. Loading Variables Outside Next.js

Next.js automatically loads environment files while operating within its normal application lifecycle.

However, some development tools execute independently of the framework.

For example:

- Database migration scripts.
- ORM configuration files.
- Test configuration files.
- Standalone maintenance scripts.

These tools may need to load the same environment configuration used by Next.js.

The `@next/env` package provides access to the environment-loading functionality used by the framework.

Its `loadEnvConfig` function can load environment configuration from an application's root directory.

For example, if an external development script requires this package and the application uses Next.js 16.0.0, the corresponding dependency may be installed with:

    npm install -D @next/env@16.0.0

The version should be aligned with the existing framework version.

If an independent production process requires the package at runtime, it must be available as a runtime dependency in that process.

This installation command is provided only as a reference.

Next.js applications do not need to call `loadEnvConfig` manually during their normal framework-managed execution.

## 18. Test Environment Variables

Automated tests should execute against predictable and isolated configuration.

For example, a payment service test should not accidentally communicate with the production payment provider.

Next.js supports `.env.test` for test-specific configuration.

When the execution mode is `test`:

- Development-specific defaults are not selected.
- Production-specific defaults are not selected.
- `.env.local` is ignored.
- `.env.test.local` can supply local test-specific overrides.
- Variables already provided through `process.env` retain priority.

Ignoring `.env.local` helps reduce differences between developers' local testing environments.

Shared test configuration should contain only non-sensitive values or explicit test placeholders.

Private test credentials should be supplied securely through the appropriate local or automated execution environment.

This configuration strategy helps establish isolation between testing and production systems.

## 19. Environment Variable Security

Environment variables can help keep sensitive configuration separate from application source code.

However, they are not automatically a complete security solution.

Secrets may still be exposed through incorrect application behaviour, build configuration, logging, or deployment practices.

### 19.1. Version control

Real environment files containing credentials should not be committed to Git.

A project may maintain a template such as `.env.example` containing variable names and safe placeholder values.

For example:

    PAYMENT_API_URL=https://payments.example.com
    PAYMENT_SECRET_KEY=
    PAYMENT_TIMEOUT_MS=5000

The template documents the application's configuration requirements without including real credentials.

### 19.2. Public variables

Variables prefixed with `NEXT_PUBLIC_` must be considered public.

Their values may be included in generated client-side JavaScript.

They must not contain private payment credentials, database passwords, signing keys, or authentication secrets.

### 19.3. Next.js configuration

Next.js also supports an `env` property inside its framework configuration.

Values configured through this property are exposed to the build-time bundling mechanism regardless of whether their names begin with `NEXT_PUBLIC_`.

Therefore, sensitive information should not be placed in this configuration property.

### 19.4. Logging

Logging complete configuration objects is dangerous because these objects may contain credentials.

Configuration validation errors should identify the problematic variable without unnecessarily revealing its value.

### 19.5. Secret management

Production environments may obtain sensitive configuration through infrastructure-managed secret storage and controlled deployment mechanisms.

Environment variables can provide an interface through which the application receives those values.

However, secure credential management also requires appropriate access control, rotation procedures, and operational policies.

If a secret is accidentally exposed, removing it from the source code is not sufficient. The compromised credential should be revoked or rotated.

## 20. Managing Configuration Across Deployments

A professional application may use the same source code across multiple deployment environments.

    Source Repository
            |
            v
    Application Build
            |
     +------+------+
     |             |
     v             v
    Staging      Production
     |             |
     v             v
    Environment  Environment
    Configuration Configuration

Ideally, environment-specific configuration is managed independently from the application implementation.

Nevertheless, the deployment architecture must account for the difference between build-time public variables and server-side runtime configuration.

| Configuration type | Typical evaluation point |
| --- | --- |
| `NEXT_PUBLIC_` direct references | Production build. |
| Server values used during static generation | Build or regeneration. |
| Server values read during dynamic rendering | Server execution at request time. |
| Environment values used during module initialization | Module initialization. |
| Public runtime configuration endpoint | Server execution when the endpoint is requested. |

Understanding these distinctions is essential when distributing the same build artifact across multiple environments.

Also note that the older `serverRuntimeConfig` and `publicRuntimeConfig` configuration mechanisms were removed in Next.js 16.

Modern applications should use appropriate environment variables and explicit runtime configuration mechanisms instead.

## 21. Advantages and Limitations

Environment variables provide several advantages:

- Separate application configuration from business logic.
- Support multiple execution and deployment environments.
- Reduce environment-specific implementation changes.
- Help keep sensitive configuration outside source code.
- Support infrastructure-managed configuration.
- Facilitate reusable application artifacts.

However, they also have limitations:

- Values generally require runtime validation.
- Public values may become embedded into client bundles.
- Configuration changes may require restarting or rebuilding applications.
- Sensitive information can still be exposed through incorrect implementation.
- Large numbers of variables can increase operational complexity.
- Environment variables do not replace a complete secret-management strategy.

The architectural objective is to create a configuration layer that is explicit, validated, secure, and appropriate for each execution environment.

In Next.js applications, this requires understanding not only which values are configured, but also where those values are accessible and when they are evaluated.
