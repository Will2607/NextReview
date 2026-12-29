
# ESLint in Next.js

## 1. Introduction

As applications grow, maintaining code quality becomes increasingly difficult.

Different developers may introduce inconsistent implementation patterns, unused variables, incorrect React Hook usage, unnecessary complexity, or practices that negatively affect application performance.

Although TypeScript helps detect type-related problems, not every programming mistake is a type error.

For example, a React component may contain perfectly valid TypeScript code while violating the Rules of Hooks. Similarly, a Next.js application may use a standard HTML image element where the framework's optimized image component would be more appropriate.

ESLint addresses these problems through static code analysis.

Its primary purpose is to identify potentially problematic code before it reaches production and to enforce consistent engineering practices across a project.

## 2. Static Code Analysis

Static code analysis is the process of examining source code without executing the application.

Instead of waiting for a particular functionality to fail at runtime, a static analysis tool inspects the structure of the code and attempts to identify problematic patterns.

For example, consider an e-commerce checkout application where a developer introduces a conditional React Hook call.

The application might compile successfully because the code is valid TypeScript.

However, this implementation could cause inconsistent Hook execution between renders.

A properly configured ESLint rule can detect this problem before the component is executed.

Static analysis provides an additional layer of protection during development:

    Source Code
         |
         v
    Static Analysis
         |
         v
    Potential Problems Identified
         |
         v
    Developer Correction
         |
         v
    Application Execution

The main benefit is early feedback.

However, static analysis cannot guarantee that an application behaves correctly under every possible runtime condition.

Testing and runtime monitoring remain necessary.

## 3. What Is ESLint?

ESLint is an extensible static analysis tool primarily designed for JavaScript and related languages, including TypeScript when configured with the appropriate tooling.

It evaluates source code against a collection of configurable rules.

These rules may identify:

- Potential programming errors.
- Unused variables.
- Unnecessary assignments.
- Incorrect React Hook usage.
- Framework-specific anti-patterns.
- Restricted module imports.
- Inconsistent engineering conventions.

ESLint is not a compiler, bundler, or testing framework.

It does not generate the application's executable code and does not verify business functionality by running the application.

Instead, it examines source code and reports violations of configured rules.

## 4. How ESLint Works

ESLint relies on several components that work together to analyze source files.

### 4.1. Parser

The parser transforms source code into a structured representation that analysis tools can understand.

This representation is commonly known as an Abstract Syntax Tree, or AST.

A parser recognizes elements such as:

- Variable declarations.
- Functions.
- Expressions.
- Import statements.
- Conditional structures.
- Function calls.

TypeScript requires parser support capable of understanding TypeScript-specific syntax.

### 4.2. Abstract Syntax Tree

An Abstract Syntax Tree represents the logical structure of source code rather than its visual formatting.

Consider the following declaration:

    const total = price * quantity;

Conceptually, its AST contains information such as:

    VariableDeclaration
        |
        +-- Declaration kind: const
        |
        +-- Variable name: total
        |
        +-- BinaryExpression
                |
                +-- Left operand: price
                +-- Operator: *
                +-- Right operand: quantity

The representation allows ESLint rules to inspect individual elements of the program.

For example, a rule can identify a variable declaration and determine whether the declared variable is used elsewhere.

### 4.3. Rules

Rules define the conditions that ESLint evaluates.

A rule may inspect AST nodes, scope information, or other information provided by the configured parser and analysis infrastructure.

When a rule identifies a violation, it reports a diagnostic.

Some rules can also provide suggestions or automatic fixes.

### 4.4. Analysis workflow

    JavaScript / TypeScript Source
                  |
                  v
                Parser
                  |
                  v
        Abstract Syntax Tree
                  |
                  v
           Configured Rules
                  |
                  v
         Warnings and Errors

This architecture makes ESLint extensible because additional rules can be introduced without replacing the entire analysis engine.

## 5. ESLint Rules

A rule represents a specific condition or programming convention that can be evaluated automatically.

For example:

| Rule | Responsibility |
| --- | --- |
| `prefer-const` | Identifies variables that are never reassigned. |
| `eqeqeq` | Encourages or requires strict equality comparisons, depending on configuration. |
| `no-console` | Controls the use of console methods. |
| `@typescript-eslint/no-unused-vars` | Detects unused declarations in TypeScript code. |
| `react-hooks/rules-of-hooks` | Detects violations of React Hook execution rules. |
| `react-hooks/exhaustive-deps` | Detects incomplete dependency declarations in relevant Hooks. |
| `@next/next/no-img-element` | Identifies certain uses of standard HTML image elements that could benefit from Next.js image optimization. |

Rules can enforce different types of requirements.

Some identify potential bugs, while others enforce project conventions or recommend framework-specific practices.

Not every available rule should be enabled automatically.

A project's rule configuration should reflect its architectural requirements, development standards, and practical needs.

## 6. Rule Severity

ESLint allows developers to configure the severity of individual rules.

There are three severity levels.

| Severity | Numeric equivalent | Behaviour |
| --- | --- | --- |
| `off` | `0` | Disables the rule. |
| `warn` | `1` | Reports violations as warnings. |
| `error` | `2` | Reports violations as errors. |

For example:

    rules: {
      "prefer-const": "error",
      "eqeqeq": "error",
      "no-console": "warn"
    }

This configuration expresses different engineering priorities.

A variable that should be declared with `const` produces an error, whereas console usage produces a warning.

By default, ESLint can complete successfully when only warnings are present. Lint errors cause the command to return a non-zero exit status.

A warning threshold can also be configured through the command line.

For example, `--max-warnings 0` makes any reported warning sufficient to fail the linting process.

This is useful when linting acts as a mandatory quality gate in CI/CD.

## 7. ESLint Plugins and Configurations

ESLint supports different ecosystems through plugins and shareable configurations.

These concepts are related but have different responsibilities.

### 7.1. Plugins

A plugin extends ESLint with additional capabilities.

For example, the React Hooks plugin provides rules that understand React Hook usage.

A Next.js plugin provides rules that understand framework-specific conventions.

Examples include:

- `eslint-plugin-react`
- `eslint-plugin-react-hooks`
- `@next/eslint-plugin-next`
- `@typescript-eslint/eslint-plugin`

### 7.2. Shareable configurations

A shareable configuration provides a reusable selection of rules and settings.

Instead of requiring every project to manually configure dozens of individual rules, a configuration establishes a common baseline.

For example, `eslint-config-next` provides a configuration adapted to applications built with Next.js.

It brings together relevant rules and supporting tooling for Next.js, React, and React Hooks.

The distinction is important:

A plugin provides additional analysis capabilities.

A configuration determines how those capabilities are used within a project.

## 8. ESLint Flat Config

Flat Config is the modern configuration system introduced during the evolution of ESLint and used by default starting with ESLint 9.

Instead of relying on the older `.eslintrc` configuration approach, Flat Config describes linting behaviour through JavaScript configuration modules.

A common configuration filename in Next.js is:

    eslint.config.mjs

The configuration contains an ordered collection of configuration objects.

Each object can define:

- Applicable files.
- Ignored paths.
- Language settings.
- Plugins.
- Rules.
- Shared configurations.

### 8.1. File-specific configuration

Different parts of an application may require different engineering conventions.

For example, application source files may prohibit console usage, while diagnostic scripts may intentionally use console methods.

Flat Config allows rules to target specific file patterns.

This avoids applying identical requirements to every file regardless of its responsibility.

### 8.2. Configuration order

When multiple configuration objects apply to the same file, their settings are combined according to their order.

Later applicable settings can override earlier conflicting rule settings.

This allows a project to adopt a shared configuration first and introduce project-specific decisions afterwards.

Conceptually:

    Next.js Recommended Configuration
                   |
                   v
      TypeScript Configuration
                   |
                   v
       Project-Specific Rules
                   |
                   v
        Effective Configuration

This approach makes the linting policy explicit and easier to customize.

## 9. ESLint Integration in Next.js

Next.js provides an official ESLint configuration package called `eslint-config-next`.

It allows developers to establish a framework-aware linting configuration without manually assembling all the supporting rules.

Three relevant configuration entry points are:

| Configuration | Purpose |
| --- | --- |
| `eslint-config-next` | Provides the foundational Next.js, React, and React Hooks configuration. |
| `eslint-config-next/core-web-vitals` | Extends the foundational configuration with stricter severity for selected performance-related rules. |
| `eslint-config-next/typescript` | Adds TypeScript-specific linting rules. |

A TypeScript-based Next.js application can combine the Core Web Vitals configuration with the TypeScript configuration.

This establishes a useful baseline covering both framework conventions and TypeScript implementation practices.

### Installation reference

For an existing Next.js application that does not have ESLint configured, the relevant development dependencies are `eslint` and `eslint-config-next`.

For example, an application using Next.js 16.0.0 could install its corresponding configuration with:

    npm install -D eslint@^9 eslint-config-next@16.0.0

The installed `eslint-config-next` version should be aligned with the application's Next.js version, taking compatibility requirements into consideration.

This command is provided only as an integration reference. No dependencies are required for this standalone learning collection.

## 10. Core Web Vitals Rules

Core Web Vitals represent browser-based measurements related to user experience.

They include:

- Largest Contentful Paint (LCP).
- Interaction to Next Paint (INP).
- Cumulative Layout Shift (CLS).

Next.js provides several features intended to improve performance and user experience.

However, developers may unintentionally introduce implementation patterns that reduce the effectiveness of those optimizations.

The Core Web Vitals ESLint configuration raises the severity of selected framework rules associated with performance practices.

For example, a relevant rule may identify the use of an ordinary image element where the Next.js Image component would be more suitable.

### Important limitation

ESLint does not calculate actual Core Web Vitals.

It identifies source-code patterns that may affect performance.

Real performance measurements must be obtained through browser tools, monitoring systems, or real-user metrics.

This connects ESLint with the optimization concepts studied previously:

    ESLint
      -> Identifies potentially problematic patterns.

    Next.js Optimizations
      -> Provide performance-oriented implementations.

    Performance Monitoring
      -> Measures actual application behaviour.

## 11. TypeScript Rules

TypeScript and ESLint evaluate code from different perspectives.

TypeScript focuses primarily on the correctness of types.

ESLint focuses on configured programming rules and implementation patterns.

For example, a variable declaration may be completely valid according to TypeScript but violate a project rule requiring unused declarations to be removed.

The TypeScript ESLint ecosystem provides two levels of analysis:

### 11.1. Syntax-based linting

Syntax-based rules examine TypeScript code without requiring comprehensive type information.

Examples include identifying certain unused declarations and inconsistent TypeScript-specific implementation patterns.

### 11.2. Type-aware linting

Type-aware rules use information from TypeScript's type system to perform more advanced analysis.

For example, `@typescript-eslint/no-floating-promises` can identify certain promises that are not appropriately handled.

This is particularly relevant in applications that communicate with external services.

A payment notification operation may return a promise. If the application ignores that promise, a rejection could remain unhandled or the operation might not complete in the expected sequence.

Type-aware analysis can help identify such patterns.

However, type-aware rules require appropriate parser and configuration support. They are not automatically enabled merely because a project uses TypeScript or the standard Next.js TypeScript ESLint configuration.

They may also introduce additional analysis costs in large applications.

## 12. React and React Hooks Rules

React components follow specific execution conventions.

Some of these conventions cannot be fully enforced through ordinary TypeScript types.

### 12.1. Rules of Hooks

Stateful Hooks such as `useState` and `useEffect` must be called consistently at the top level of React components or custom Hooks.

Calling these Hooks conditionally can change their execution order between renders.

React relies on consistent Hook execution to associate each Hook with its corresponding state and internal behaviour.

The `react-hooks/rules-of-hooks` rule helps detect violations of these requirements.

### 12.2. Exhaustive dependencies

React Hooks such as `useEffect` can depend on values that change between renders.

If necessary dependencies are omitted, the associated logic may continue using outdated values.

Consider a logistics dashboard that subscribes to shipment updates.

If the shipment identifier changes but the effect does not declare that identifier as a dependency, the application may continue observing the previous shipment.

The `react-hooks/exhaustive-deps` rule helps identify incomplete dependency declarations.

This does not mean every warning should be resolved by mechanically adding dependencies.

Sometimes the component's logic must be reorganized to establish a correct synchronization model.

## 13. Custom Rule Configuration

Recommended configurations provide a starting point, but applications may have additional architectural requirements.

For example:

- Banking applications may restrict console usage to reduce unintended logging of sensitive information.
- E-commerce applications may enforce consistent equality comparisons.
- Enterprise applications may restrict imports between architectural layers.
- Shared modules may be prohibited from importing feature-specific implementations.

ESLint allows these decisions to be represented through configurable rules.

A particularly useful rule for architectural enforcement is `no-restricted-imports`.

It can restrict selected static import declarations based on module names or import patterns.

For example, a project may prohibit modules inside `src/shared` from importing modules located inside `src/features`.

This helps maintain a dependency direction where features depend on shared infrastructure rather than the reverse.

However, such a restriction must match the application's actual import conventions. It does not independently discover or enforce every possible architectural dependency.

ESLint supports architecture by enforcing selected policies, but it does not design the architecture itself.

## 14. Ignoring Files and Directories

Not every file in a project should participate in linting.

Applications commonly contain generated or compiled files, including:

- Next.js build output.
- Static export output.
- Coverage reports.
- Generated type declarations.
- Third-party dependencies.

Analyzing these files can produce unnecessary diagnostics and increase execution time.

Flat Config supports global ignore patterns to exclude relevant files and directories.

Examples of commonly excluded paths include:

    .next/
    out/
    build/
    coverage/
    next-env.d.ts

The official Next.js ESLint configuration already includes several default exclusions.

Projects may extend the exclusions when necessary.

Ignore patterns should not be used to hide genuine quality problems in application source code.

## 15. Automatic Fixes

Some ESLint rules provide automatic fixes.

For example, certain variable declarations can be changed from `let` to `const` when reassignment never occurs.

The ESLint CLI supports automatic fixes through the `--fix` option.

For an application with ESLint already installed:

    npx eslint . --fix

This instructs ESLint to apply available fixes directly to eligible source files.

However, not every violation can be corrected automatically.

Some problems require architectural decisions, business knowledge, or an understanding of runtime behaviour.

Automatic fixes should be reviewed before committing the resulting changes, especially when applied across an entire repository.

The `--fix` command is a source-code modification operation and should not be treated as a read-only validation command.

## 16. Suppressing ESLint Rules

ESLint supports inline directives for exceptional situations where a specific rule should not be applied.

For example, a developer can suppress an individual rule for the following line.

This capability can be useful when a particular implementation is intentional and the rule cannot recognize its context correctly.

However, unnecessary suppressions weaken the quality policy of the application.

A suppression should:

- Target a specific rule.
- Have the smallest possible scope.
- Document why the exception is necessary.
- Be reviewed when the surrounding implementation changes.

Disabling entire categories of rules to eliminate warnings is generally a poor engineering practice.

## 17. ESLint Changes in Next.js 16

Earlier versions of Next.js provided the `next lint` command as an integrated linting interface.

Next.js 16 removed that command.

Linting is now performed directly through tools such as ESLint.

For an existing application that already has ESLint installed, the corresponding command is:

    npx eslint .

Next.js 16 also removed automatic linting from `next build`.

This means that a successful production build does not necessarily indicate that the project satisfies its ESLint rules.

The former `eslint` configuration option in `next.config` has also been removed.

ESLint should be managed using its own configuration and execution workflow.

This separation makes code-quality validation an explicit responsibility of the development process.

## 18. ESLint in CI/CD

In enterprise applications, linting is commonly part of an automated validation pipeline.

The objective is to prevent code that violates established quality requirements from being merged or deployed.

A possible validation sequence is:

    Pull Request
         |
         v
    ESLint Validation
         |
         v
    TypeScript Validation
         |
         v
    Automated Tests
         |
         v
    Production Build
         |
         v
    Deployment

Each stage has a different responsibility.

If ESLint fails, the pipeline can stop before progressing to subsequent stages.

For strict linting policies, an application may use:

    npx eslint . --max-warnings 0

This prevents the pipeline from succeeding when lint warnings remain.

The precise validation order depends on the project's infrastructure and engineering policies.

In Next.js 16, configuring linting independently is particularly important because production builds no longer execute it automatically.

## 19. ESLint vs TypeScript vs Prettier

These tools complement each other, but they solve different problems.

| Tool | Primary responsibility |
| --- | --- |
| TypeScript | Static type correctness. |
| ESLint | Static analysis of programming practices, potential bugs, and configured conventions. |
| Prettier | Consistent source-code formatting. |

Consider a payment service.

TypeScript can identify situations where an incorrect data type is passed to a function.

ESLint can identify unused declarations or certain improperly handled asynchronous operations.

Prettier can standardize indentation, spacing, and line wrapping.

Using TypeScript does not eliminate the need for ESLint.

Similarly, using a formatter does not guarantee that the formatted code follows good programming practices.

A maintainable application benefits from assigning each tool a clear responsibility.

## 20. Architectural Considerations and Limitations

ESLint is particularly valuable in collaborative development environments because it transforms selected engineering standards into automated checks.

Its main advantages include:

- Early detection of problematic code patterns.
- Consistent development conventions.
- Reduced effort spent reviewing repetitive issues.
- Improved adherence to framework practices.
- Automated enforcement of selected architectural policies.

Nevertheless, ESLint has important limitations:

- It cannot guarantee correct business behaviour.
- It cannot detect every security vulnerability.
- It does not measure actual application performance.
- It cannot replace unit, integration, or end-to-end testing.
- Poorly configured rules may generate unnecessary warnings.
- Advanced analysis can increase validation time.

The objective is not to enable every possible rule.

The objective is to establish a useful and maintainable quality policy that helps developers deliver reliable applications without introducing unnecessary complexity.

In Next.js, ESLint works best when combined with TypeScript, framework-aware configuration, automated testing, and clearly defined architectural standards.
