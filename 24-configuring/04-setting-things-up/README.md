
# Setting Things Up in Next.js

## 1. Introduction

Setting up a Next.js application involves more than installing dependencies and preparing a development server.

A professional application requires a development environment where different tools work together to support consistent implementation, reliable validation, and efficient collaboration.

Consider a digital banking platform maintained by several development teams.

Developers may work on different operating systems, use different editors, and implement independent application features.

Without a standardized development environment, the project may experience:

- Inconsistent source-code formatting.
- Different dependency versions.
- Conflicting validation rules.
- Inconsistent module imports.
- Type-checking differences between local and CI environments.
- Configuration changes that unintentionally affect other teams.

The purpose of setting up an application correctly is to establish a common foundation that allows developers to concentrate on business functionality rather than repeatedly resolving development environment problems.

This topic focuses on integrating the tools studied previously: TypeScript, ESLint, and Prettier.

## 2. The Development Toolchain

A development toolchain is a collection of tools, configurations, and processes that support the development lifecycle of an application.

Each tool has a specific responsibility.

In a Next.js application, the development toolchain may include:

| Tool | Responsibility |
| --- | --- |
| Node.js | Executes development tools and server-side JavaScript. |
| npm | Manages dependencies and project scripts. |
| Next.js | Provides the application framework and compilation infrastructure. |
| TypeScript | Validates static type correctness. |
| ESLint | Detects problematic code patterns. |
| Prettier | Standardizes source-code formatting. |
| Git | Tracks source-code and configuration changes. |

These tools should not be understood as independent technologies installed without coordination.

They form an integrated development environment.

For example:

    Developer writes TypeScript code
                  |
                  v
          Prettier formats it
                  |
                  v
          ESLint analyzes it
                  |
                  v
       TypeScript validates types
                  |
                  v
       Next.js builds the application

This diagram represents a possible development workflow rather than a mandatory internal execution sequence.

The tools can be executed independently, and some validation tasks may run in parallel.

The important principle is that each tool has a clearly defined responsibility.

## 3. Configuration as Part of the Application

Configuration files define how development tools and the application behave.

Although they may not contain business functionality, they are an important part of the application's technical foundation.

For example, changing TypeScript's strictness settings can affect which implementations are considered valid.

Changing ESLint rules can modify the engineering standards enforced during development.

Changing Next.js configuration can affect how the framework processes routes, images, headers, or application output.

Configuration should therefore be treated as version-controlled engineering code rather than as an individual developer's preference.

A configuration change may affect:

- Every developer working on the project.
- Automated validation pipelines.
- Production compilation.
- Deployment behaviour.
- Application architecture.

For this reason, configuration changes should be reviewed with the same care as application source-code changes.

## 4. Configuration File Responsibilities

A Next.js application using TypeScript, ESLint, and Prettier may contain the following files:

    application/
    ├── src/
    │   ├── app/
    │   ├── features/
    │   └── shared/
    ├── public/
    ├── package.json
    ├── package-lock.json
    ├── next.config.ts
    ├── tsconfig.json
    ├── next-env.d.ts
    ├── eslint.config.mjs
    ├── .prettierrc.json
    ├── .prettierignore
    └── .gitignore

This is an illustrative application structure. Not every file is mandatory, and several organizational decisions depend on the project.

Each configuration file has a different responsibility.

| File | Responsibility |
| --- | --- |
| `package.json` | Defines dependencies, project metadata, and executable scripts. |
| `package-lock.json` | Records resolved dependency versions for npm installations. |
| `next.config.ts` | Configures framework-specific behaviour. |
| `tsconfig.json` | Configures TypeScript compilation and type analysis. |
| `next-env.d.ts` | Provides generated Next.js type declarations. |
| `eslint.config.mjs` | Defines static code analysis policies. |
| `.prettierrc.json` | Defines source-code formatting preferences. |
| `.prettierignore` | Excludes selected paths from formatting. |
| `.gitignore` | Prevents eligible untracked files from being added to version control. |

Understanding these responsibilities helps developers determine where a particular configuration belongs.

For example, formatting preferences should not be configured inside `next.config.ts`, and TypeScript compiler options should not be defined inside the Prettier configuration.

## 5. Dependency Management and Reproducibility

A reliable development environment should produce predictable results across different machines.

Modern applications depend on many external packages.

These packages may themselves depend on other packages, creating a dependency tree.

Without consistent dependency resolution, two developers could install different versions of the same dependency and experience different behaviour.

### 5.1. package.json

The `package.json` file describes the packages required by the application and the scripts used to interact with it.

Dependencies generally belong to two categories:

- Runtime dependencies.
- Development dependencies.

Runtime dependencies support the operation of the application.

Development dependencies support activities such as type checking, linting, formatting, testing, and compilation.

For example, React and Next.js are fundamental application dependencies, while ESLint and Prettier are generally development dependencies.

This classification helps communicate the purpose of each package.

### 5.2. package-lock.json

The npm lockfile records the resolved dependency tree.

Its purpose is to help reproduce dependency installations consistently.

Consider the following situations:

    Developer A
        |
        v
    Installs dependencies
        |
        v
    Resolved dependency versions


    CI Environment
        |
        v
    Installs dependencies using the lockfile
        |
        v
    Consistent dependency versions

Keeping the lockfile under version control helps reduce differences between local development and automated environments.

In an npm-based project, `npm ci` is commonly used in CI environments to install dependencies according to the existing lockfile.

It requires a compatible lockfile and does not update it to accommodate inconsistent dependency declarations.

However, dependency reproducibility also depends on factors such as Node.js compatibility, npm configuration, and platform-specific dependencies.

A lockfile alone does not guarantee that every operating environment behaves identically.

## 6. Next.js Configuration

The `next.config.ts` file controls framework-specific behaviour.

It provides a centralized location for supported Next.js configuration options.

For example, an application may configure:

- Image optimization.
- Redirects.
- HTTP response headers.
- Typed routes.
- TypeScript build behaviour.
- Build output characteristics.

These settings affect how Next.js processes and executes the application.

The configuration can be typed using the `NextConfig` type exported by Next.js.

An important architectural principle is to keep framework configuration separate from business logic.

For example, the calculation of a payment fee should belong to a payment domain or service module rather than being implemented inside `next.config.ts`.

Similarly, aircraft seat selection rules should belong to the reservation domain rather than the framework configuration.

Framework configuration defines the technical operating environment.

Business logic defines the application's behaviour within that environment.

## 7. Integrating TypeScript

TypeScript integration establishes a common type-checking policy for the application.

The `tsconfig.json` file describes how TypeScript analyzes source files and resolves imported modules.

When integrating TypeScript into an existing Next.js application, developers should consider:

- Strict type-checking behaviour.
- Module resolution.
- Import aliases.
- Framework-specific plugins.
- Generated Next.js type declarations.
- The files included in the TypeScript project.

Next.js provides recommended TypeScript configuration for applications using the framework.

Existing configuration should be preserved whenever possible rather than replaced with an unrelated configuration copied from another project.

### 7.1. Generated declarations

Next.js generates framework-specific declarations, including information about application routes.

These declarations allow TypeScript to understand framework conventions and route-aware helpers.

The generated `next-env.d.ts` file and relevant declarations inside the Next.js output directory must be available to the TypeScript project.

They should not be edited manually.

### 7.2. Generating types independently

Next.js provides the `next typegen` command.

This command prepares generated type declarations without requiring a complete production build.

An existing Next.js application can therefore combine type generation with independent TypeScript validation:

    next typegen
         |
         v
    Generated Next.js Definitions
         |
         v
    TypeScript Validation

This is particularly useful in automated environments where route types may not have been generated previously.

Although type checking can be performed without emitting application JavaScript, type generation itself creates or updates framework-managed declaration files.

## 8. Import Aliases

As applications grow, their source files are commonly organized into multiple architectural layers and features.

For example:

    src/
    ├── app/
    ├── features/
    │   ├── accounts/
    │   ├── payments/
    │   └── transactions/
    └── shared/
        ├── components/
        ├── utilities/
        └── types/

A component located deeply inside a feature may need to import a shared module.

Without aliases, the import could require several relative directory references.

Import aliases provide a shorter and more stable way to reference application modules.

For example, the `@/` alias can represent the `src` directory.

This allows developers to use imports such as:

    @/features/payments/services/payment-service
    @/shared/components/button
    @/shared/utilities/currency

Next.js supports TypeScript path mappings, which allow these aliases to be resolved during application compilation.

### Architectural implications

Import aliases improve navigation and readability, but they do not automatically enforce architecture.

For example, an alias may make it easy for a shared module to import a feature implementation, even when that dependency direction is undesirable.

Architectural policies must still be defined through:

- Clear module responsibilities.
- Agreed dependency boundaries.
- Appropriate linting rules.
- Code reviews.

Import aliases improve how dependencies are expressed.

They do not determine whether those dependencies are architecturally correct.

## 9. Integrating ESLint

ESLint provides automated enforcement of selected code-quality policies.

In a Next.js application, the official configuration provides rules that understand framework-specific implementation patterns.

A TypeScript-based application can combine:

- `eslint-config-next/core-web-vitals`.
- `eslint-config-next/typescript`.
- Additional project-specific rules.

The resulting configuration establishes a shared quality policy.

For example, a banking application may introduce rules related to:

- Unused declarations.
- Strict equality comparisons.
- Console usage.
- Restricted imports.

The ESLint configuration should reflect genuine engineering requirements.

Installing many unrelated configurations can increase complexity, produce conflicting rules, and make diagnostics harder to interpret.

### Next.js 16 considerations

Next.js 16 no longer provides the `next lint` command.

ESLint must be executed through its own command-line interface.

Additionally, linting is no longer executed automatically by `next build`.

Consequently, projects must explicitly define how linting participates in their development and validation workflows.

## 10. Integrating Prettier

Prettier establishes the application's shared formatting policy.

Its configuration should define formatting preferences independently from code-quality rules.

For example:

- Indentation width.
- Quote preference.
- Semicolon preference.
- Approximate line width.
- Trailing commas.
- Line endings.

A shared configuration allows developers using different operating systems and editors to format files consistently.

### Avoiding configuration conflicts

ESLint configurations may include formatting-related rules that conflict with Prettier.

These conflicts can result in one tool reversing changes introduced by the other.

The `eslint-config-prettier` package helps prevent this situation by disabling compatible conflicting ESLint rules.

Within ESLint Flat Config, its configuration should appear after the relevant rule configurations that it needs to override.

The resulting responsibilities are:

    TypeScript -> Type correctness

    ESLint     -> Code quality and conventions

    Prettier   -> Code presentation

This separation should remain clear throughout the application setup.

## 11. Project Scripts

Project scripts provide a standardized interface for executing development and validation tasks.

Rather than requiring every developer to remember individual tool commands and arguments, the application can expose meaningful scripts through `package.json`.

For example:

| Script | Responsibility |
| --- | --- |
| `dev` | Starts the Next.js development environment. |
| `build` | Produces a production build. |
| `start` | Starts a compatible production server from an existing build. |
| `lint` | Executes ESLint. |
| `lint:fix` | Applies available ESLint fixes. |
| `typecheck` | Generates framework types and validates TypeScript. |
| `format` | Applies Prettier formatting. |
| `format:check` | Validates formatting without rewriting source files. |
| `check` | Executes a coordinated collection of validation tasks. |

These names, except where a tool imposes specific conventions, are project-level decisions.

The main objective is to ensure that developers and automated environments execute the same validation processes.

### 11.1. Validation and modification scripts

An important distinction exists between scripts that validate files and scripts that modify them.

For example:

    Validation:
      eslint .
      prettier . --check
      tsc --noEmit

    Modification:
      eslint . --fix
      prettier . --write

Validation scripts are suitable for automated quality gates because they report problems without intentionally rewriting application source code.

Commands that perform type generation or incremental checking may still create or update generated tooling files.

Modification scripts are intended to help developers correct problems during development.

They should be used deliberately because they can introduce source-code changes.

### 11.2. Composing scripts

Project scripts can combine independent validation operations.

For example, a `check` script may execute formatting validation, linting, and TypeScript validation sequentially.

The `&&` operator allows the next command to execute only when the preceding command completes successfully.

This makes the combined script useful as a quality gate.

## 12. Editor Integration

A shared development environment should not depend entirely on individual editor preferences.

Developers using Cursor, Visual Studio Code, or another compatible editor can configure their tools to recognize the project's development configuration.

A useful editor setup may include:

- The workspace TypeScript version.
- The Next.js TypeScript plugin.
- ESLint diagnostics.
- Prettier as the default formatter.
- Automatic formatting when saving supported files.

Conceptually:

    Developer modifies a file
                |
                v
    Editor provides type and lint feedback
                |
                v
           Developer saves
                |
                v
       Prettier formats the file

This provides immediate feedback throughout development.

However, editor integration is not sufficient as the only quality-control mechanism.

Developers may disable extensions, use different editors, or configure their local environment differently.

The project's independent validation scripts must remain the authoritative checks.

## 13. Local Development and CI/CD Consistency

A professional application should follow consistent validation policies regardless of where the validation occurs.

For example, consider a developer implementing a payment feature.

The local workflow may be:

    Implement Feature
           |
           v
    Editor Diagnostics
           |
           v
    Local Validation
           |
           v
        Commit

The automated workflow may be:

    Pull Request
         |
         v
    Reproduce Dependencies
         |
         v
    Formatting Validation
         |
         v
    ESLint Validation
         |
         v
    Type Generation and Type Checking
         |
         v
    Automated Tests
         |
         v
    Production Build

The tools may be executed in a different order or in parallel depending on the project.

The essential requirement is that validation policies remain consistent.

In Next.js 16, independent linting is necessary when linting forms part of the project's quality requirements.

A successful build alone does not prove that formatting, linting, testing, and business requirements have all been satisfied.

## 14. Managing Generated and Local Files

Applications contain different categories of files.

Some files represent the manually maintained source of truth.

Others are generated by the framework or development tools.

Examples of files commonly maintained in version control include:

- Application source files.
- Shared configuration files.
- Dependency manifests.
- Dependency lockfiles.
- Documentation.

Examples of generated or local files commonly excluded from version control include:

- `node_modules/`.
- `.next/`.
- Coverage reports.
- Generated Next.js declarations.
- Local machine-specific configuration.
- Local files containing credentials or secrets.

The exact ignore policy depends on the application and its tooling.

The distinction matters because generated files can become outdated, introduce unnecessary repository noise, or create inconsistencies when stored alongside manually maintained source files.

Generated files should generally be recreated by their responsible tools.

## 15. Diagnosing Configuration Problems

When development tools report errors, developers should first determine which tool is responsible for the diagnostic.

Different problems require different solutions.

| Problem | Relevant area |
| --- | --- |
| Incorrect TypeScript property type | TypeScript and application code. |
| Invalid internal navigation destination | Generated Next.js route types and route structure. |
| Unused variable | ESLint or TypeScript, depending on configuration. |
| Inconsistent indentation | Prettier configuration. |
| Unresolved path alias | TypeScript path mapping and module resolution. |
| Build failure | Next.js compilation or application configuration. |
| Different dependency versions | Dependency manifest, lockfile, or installation environment. |

A systematic approach prevents developers from making unnecessary configuration changes.

For example, if TypeScript reports that a function receives an incompatible argument, disabling an ESLint rule will not resolve the underlying problem.

Similarly, changing Prettier's print width will not resolve a module-resolution error.

The first step in troubleshooting is understanding the responsibility of the tool producing the diagnostic.

## 16. Integration into an Existing Application

When introducing or reviewing this toolchain in an existing Next.js application, a controlled approach is recommended.

First, inspect the project's current dependencies and configuration files.

Determine which tools are already available and whether they are compatible with the application's Next.js version.

Next, review the existing TypeScript configuration and preserve framework-specific settings, generated type includes, and established module aliases.

Then, review ESLint and Prettier independently.

If both tools are used, ensure that their responsibilities do not conflict.

Afterwards, establish consistent scripts for development and validation.

Finally, configure the development environment and automated workflows to use the same project-level policies.

If a required tool is missing, its installation should be planned separately using compatible versions.

For example, if an existing application already has TypeScript and a compatible ESLint configuration, but does not have Prettier, the relevant additional dependencies could be:

    npm install --save-dev --save-exact prettier
    npm install --save-dev eslint-config-prettier

These commands are integration references only. They are not instructions to modify this learning collection.

Introducing configuration changes incrementally makes it easier to understand their effects and identify the source of unexpected problems.

Replacing every configuration file simultaneously can introduce unnecessary regressions and make troubleshooting more difficult.

## 17. Architectural Considerations

A well-configured Next.js application provides a consistent technical foundation for software development.

However, configuration alone does not guarantee good architecture.

A maintainable application also requires:

- Clear separation of responsibilities.
- Well-defined module boundaries.
- Reliable business contracts.
- Appropriate security controls.
- Effective automated testing.
- Consistent engineering practices.

The development toolchain supports these objectives by automating selected checks and reducing unnecessary inconsistencies.

For a large application, such as an airline reservation platform, digital banking system, or healthcare service, a shared configuration allows independent feature teams to operate under common development standards.

The main objective is not to maximize the number of tools or configuration options.

It is to establish the simplest reliable environment that satisfies the application's engineering requirements.
