
# Prettier in Next.js

## 1. Introduction

In collaborative software development, different developers often have different preferences regarding code formatting.

Some developers prefer single quotes, while others prefer double quotes. Some use two spaces for indentation, while others use four. Developers may also disagree about line wrapping, trailing commas, or the placement of function arguments.

Although these differences generally do not affect application behaviour, they can introduce unnecessary inconsistencies throughout a codebase.

Consider an enterprise banking application maintained by several development teams.

Without a common formatting standard, each team might write code using different conventions. Over time, this makes the application harder to read and creates unnecessary differences in commits and pull requests.

Code reviews may become focused on formatting decisions instead of business requirements, architecture, security, and implementation quality.

Prettier addresses this problem by automating code formatting according to a consistent set of rules.

## 2. What Is Prettier?

Prettier is an automated code formatter designed to produce consistent and readable source code.

It supports multiple languages and file formats commonly used in modern frontend applications, including:

- JavaScript.
- TypeScript.
- JSX.
- TSX.
- HTML.
- CSS.
- Sass.
- JSON.
- Markdown.
- YAML.

This makes Prettier particularly useful in Next.js applications, where a single project may contain application logic, React components, stylesheets, configuration files, and documentation.

Prettier does not attempt to determine whether an application implements its business requirements correctly.

Its responsibility is to standardize the presentation of source code while preserving its intended behaviour.

## 3. Opinionated Code Formatting

Prettier is described as an opinionated formatter because it makes many formatting decisions automatically.

Traditional formatting configurations may expose hundreds of individual options, allowing developers to customize almost every aspect of source-code presentation.

Prettier intentionally limits these decisions.

Its philosophy is that development teams should spend less time discussing formatting preferences and more time solving actual engineering problems.

For example, when an object becomes too large to fit comfortably on one line, Prettier decides how to distribute its properties across multiple lines.

Developers do not need to manually define every possible formatting rule.

This approach provides several benefits:

- Reduces formatting discussions.
- Establishes predictable source-code presentation.
- Simplifies code reviews.
- Reduces unnecessary configuration complexity.
- Makes formatting consistent across development environments.

The limitation is that developers must accept some formatting decisions made by the tool.

Prettier prioritizes consistency over unlimited customization.

## 4. How Prettier Works

Prettier does not simply replace spaces, insert line breaks, or search for text patterns.

It understands the syntactic structure of the source code.

The formatting process can be represented as follows:

    Original Source Code
             |
             v
           Parser
             |
             v
    Abstract Syntax Tree
             |
             v
     Document Representation
             |
             v
       Formatting Process
             |
             v
      Formatted Source Code

### 4.1. Parsing

The parser analyzes the original source code and constructs an Abstract Syntax Tree, commonly known as an AST.

The AST represents the structure of the program.

For example, it can distinguish between:

- Function declarations.
- Variable declarations.
- Object properties.
- Conditional expressions.
- Function arguments.
- JSX elements.

This allows Prettier to understand the relationship between different parts of the source code.

### 4.2. Document representation

After parsing the code, Prettier constructs an intermediate representation describing how the code can be printed.

This representation contains formatting decisions related to indentation, grouping, spacing, and potential line breaks.

### 4.3. Printing

The formatting engine evaluates the intermediate representation together with the configured formatting options.

It then generates a new textual representation of the source code.

For example, a long function call may be distributed across multiple lines to improve readability.

The intention is to change the presentation of the source code without changing its underlying program logic.

### 4.4. Idempotence

An important property of automated formatting is idempotence.

When the same formatter version and configuration are applied repeatedly to already formatted code, the result should remain stable.

This prevents files from changing unnecessarily every time the formatting tool runs.

Conceptually:

    Original Code
         |
         v
    Prettier
         |
         v
    Formatted Code
         |
         v
    Prettier Again
         |
         v
    Same Formatted Code

This property is especially valuable when formatting is executed by editors, command-line tools, and automated pipelines.

## 5. Prettier vs ESLint vs TypeScript

Prettier, ESLint, and TypeScript serve different responsibilities.

Consider a payment processing application.

TypeScript can determine whether the amount passed to a payment function has the expected type.

ESLint can identify unused declarations, problematic React Hook usage, or certain improperly handled asynchronous operations.

Prettier can standardize the indentation, spacing, and line wrapping of the same implementation.

| Tool | Responsibility |
| --- | --- |
| TypeScript | Static type checking. |
| ESLint | Detection of problematic code patterns and enforcement of conventions. |
| Prettier | Automated source-code formatting. |

These tools complement each other.

An application can contain perfectly formatted code while still containing type errors, security vulnerabilities, or incorrect business logic.

Similarly, an application can be type-safe while having inconsistent formatting.

Using Prettier does not eliminate the need for TypeScript or ESLint.

## 6. Prettier Integration in Next.js

Prettier is not a mandatory part of the Next.js framework.

Next.js applications can compile and execute without it.

Instead, Prettier operates as a development tool that can be integrated into an existing application.

A typical development workflow may contain the following responsibilities:

    Developer
        |
        v
    Prettier
        |
        v
    ESLint
        |
        v
    TypeScript
        |
        v
    Next.js Build

Each tool performs an independent task.

Prettier is not responsible for rendering pages, bundling application modules, optimizing resources, or managing the Next.js runtime.

It operates on source files.

### Installation reference

In an existing Next.js application, Prettier can be installed as a development dependency:

    npm install --save-dev --save-exact prettier

Saving an exact version helps reduce formatting differences caused by changes between Prettier releases.

For integration with ESLint, the following package may also be installed:

    npm install -D eslint-config-prettier

These commands are provided only as integration references.

No dependencies are required for this standalone learning collection.

## 7. Configuration Files

Prettier allows projects to define their formatting preferences through configuration files.

Common supported filenames include:

- `.prettierrc`
- `.prettierrc.json`
- `.prettierrc.yaml`
- `prettier.config.js`
- `prettier.config.mjs`
- `prettier.config.cjs`

JSON-based configuration is useful when formatting requirements can be expressed through static values.

JavaScript-based configuration can be useful when a project needs to compose or reuse configuration objects.

Prettier searches for configuration starting from the location of the file being formatted and continues through its ancestor directories until an applicable configuration is found.

This allows different projects to maintain their own formatting standards.

A version-controlled configuration ensures that developers working on the same application apply consistent formatting decisions.

Prettier can also consume compatible settings from `.editorconfig`.

Explicit Prettier configuration can override the corresponding EditorConfig settings.

## 8. Common Formatting Options

Prettier provides a limited collection of options that influence the presentation of source code.

### 8.1. semi

Controls whether Prettier prints semicolons at the end of statements where appropriate.

When set to `true`, semicolons are generally included.

When set to `false`, unnecessary trailing semicolons are omitted, although Prettier may still insert semicolons where needed to avoid ambiguous interpretation.

This is primarily a formatting preference.

### 8.2. singleQuote

Controls the preference for single or double quotes in supported languages.

For JavaScript and TypeScript:

- `true` prefers single quotes.
- `false` prefers double quotes.

Prettier may use the alternative quote style when doing so avoids unnecessary escaping.

JSX has a separate `jsxSingleQuote` option.

### 8.3. tabWidth

Defines the preferred indentation width.

A value of `2` represents two columns per indentation level.

A value of `4` represents four columns per indentation level.

Consistent indentation helps communicate the relationship between nested structures.

### 8.4. useTabs

Determines whether indentation uses tabs or spaces.

When disabled, Prettier uses spaces for indentation.

Projects should maintain a common indentation policy rather than allowing individual developers to introduce inconsistent formatting.

### 8.5. printWidth

Defines the approximate line width that Prettier aims to achieve.

For example, a value of `80` encourages Prettier to distribute long expressions across multiple lines.

It is important to understand that `printWidth` is not a strict maximum line length.

Some lines may remain longer when breaking them would be undesirable or unsupported.

### 8.6. trailingComma

Controls trailing commas in supported syntactic structures.

Common values are:

- `none`
- `es5`
- `all`

Trailing commas can reduce unnecessary Git differences when new properties or arguments are added to multiline structures.

### 8.7. bracketSpacing

Controls spacing inside supported object braces.

When enabled, an object may be formatted as:

    { id: "PAY-1001" }

When disabled:

    {id: "PAY-1001"}

This affects presentation rather than object behaviour.

### 8.8. arrowParens

Controls parentheses around single-parameter arrow functions.

The `always` option retains parentheses.

The `avoid` option omits them when the syntax allows it.

### 8.9. endOfLine

Controls the line-ending convention.

Different operating systems may use different line endings.

Using `lf` can help maintain consistent file representation across collaborative development environments.

However, line-ending consistency also depends on Git configuration and repository policies.

### Options summary

| Option | Example value | Responsibility |
| --- | --- | --- |
| `semi` | `true` | Semicolon preference. |
| `singleQuote` | `false` | Quote preference. |
| `tabWidth` | `2` | Indentation width. |
| `useTabs` | `false` | Tabs or spaces. |
| `printWidth` | `80` | Approximate line width. |
| `trailingComma` | `"all"` | Trailing comma style. |
| `bracketSpacing` | `true` | Object brace spacing. |
| `arrowParens` | `"always"` | Arrow function parentheses. |
| `endOfLine` | `"lf"` | Line-ending convention. |

These values represent a possible project configuration rather than mandatory Next.js requirements.

## 9. Configuration Overrides

An application may contain different types of source files with different formatting requirements.

For example, a healthcare platform may use TypeScript for application logic, Markdown for technical documentation, and JSON for configuration.

Applying identical formatting preferences to every file type may not always be appropriate.

Prettier supports configuration overrides.

Overrides allow specific formatting options to be applied to selected files, directories, or extensions.

For example:

- TypeScript files may use an approximate width of 80 characters.
- Markdown documentation may use a different prose-wrapping policy.
- Legacy JavaScript files may retain a different indentation convention.

Overrides should be used when a genuine requirement exists.

Excessive overrides can make the formatting policy harder to understand and maintain.

The objective is to preserve consistency while supporting legitimate differences between file types.

## 10. Ignoring Files

Some files should not be formatted automatically.

Next.js applications can contain generated build artifacts, generated declarations, coverage reports, and other machine-produced files.

Formatting these files is generally unnecessary because their contents are managed by other tools.

Prettier supports a `.prettierignore` file containing Git-style ignore patterns.

Common exclusions in a Next.js application include:

    .next/
    out/
    build/
    coverage/
    next-env.d.ts

Prettier already excludes certain directories, such as `node_modules`, by default.

Its CLI also considers `.gitignore` under the documented default conditions.

The objective of ignore patterns is to avoid unnecessary formatting operations and preserve files that should remain under the control of their generating tools.

### Ignoring individual code structures

Prettier also supports language-specific ignore comments.

In JavaScript and TypeScript, the following comment can prevent formatting of the next AST node:

    // prettier-ignore

This can be useful when a particular structure requires a deliberate visual arrangement.

However, such exceptions should remain uncommon.

Frequent use of ignore directives can undermine the consistency that Prettier is intended to provide.

## 11. Editor Integration

Prettier can be integrated with development environments such as Visual Studio Code and Cursor.

A common workflow is to configure Prettier as the default formatter for supported languages and enable formatting when a file is saved.

Conceptually:

    Developer Writes Code
              |
              v
          Saves File
              |
              v
       Prettier Executes
              |
              v
       Formatted Source

This provides immediate feedback and removes the need for developers to manually format every file.

The editor should use the project's installed Prettier version and configuration whenever possible.

Otherwise, differences between editor versions and project versions may produce inconsistent formatting results.

Editor integration does not replace automated formatting checks in CI/CD because individual developers may have different editor settings.

## 12. Integrating Prettier with ESLint

ESLint and Prettier may overlap when ESLint configurations contain formatting-related rules.

Consider a project where an ESLint rule expects single quotes, while Prettier prefers double quotes.

When Prettier formats the file, ESLint could report a violation.

When ESLint corrects the violation, Prettier could change the file again.

This creates conflicting responsibilities.

The solution is to define a clear separation:

    ESLint
        |
        v
    Code Quality and Programming Rules


    Prettier
        |
        v
    Source-Code Formatting

The `eslint-config-prettier` package helps establish this separation by disabling supported ESLint rules that are unnecessary or may conflict with Prettier.

It should be placed after the relevant ESLint configurations whose formatting-related rules it needs to override.

For Next.js 16, the Flat Config entry point is:

    eslint-config-prettier/flat

Importantly, `eslint-config-prettier` does not execute Prettier.

It only adjusts the ESLint configuration.

Prettier must still be executed separately through the CLI, editor integration, or its programmatic API.

This distinction prevents developers from incorrectly assuming that configuring ESLint automatically formats their source files.

## 13. Command-Line Interface

Prettier provides a command-line interface for checking and formatting files.

The following commands assume that Prettier is already installed in an existing application.

### 13.1. Checking formatting

    npx prettier . --check

This command determines whether matching files already satisfy the configured formatting standards.

It does not rewrite the source files.

This makes it suitable for validation pipelines.

### 13.2. Applying formatting

    npx prettier . --write

This command formats matching files and writes the results back to disk.

Unlike `--check`, it modifies source files.

Developers should review the resulting changes before committing them.

### 13.3. Formatting a specific file

Prettier can also operate on individual files.

For example:

    npx prettier src/features/payments/payment.service.ts --write

Targeted formatting can be useful when introducing changes without reformatting an entire existing application.

### 13.4. Exit codes

Prettier communicates formatting results through process exit codes.

| Exit code | Meaning |
| --- | --- |
| `0` | Formatting validation succeeded. |
| `1` | At least one file requires formatting. |
| `2` | Prettier encountered an execution problem. |

These exit codes allow automated systems to determine whether formatting requirements have been satisfied.

The commands in this section are integration references and do not need to be executed for this standalone collection.

## 14. Prettier in CI/CD

Formatting consistency should not depend exclusively on developers remembering to run formatting tools.

A shared CI/CD pipeline can enforce the project's formatting policy through a read-only formatting check.

For example:

    Pull Request
         |
         v
    Prettier Check
         |
         v
    ESLint Check
         |
         v
    TypeScript Check
         |
         v
    Automated Tests
         |
         v
    Production Build

If the formatting check fails, the pipeline can prevent the pull request from progressing until the formatting differences are corrected.

Normally, a validation pipeline should report formatting problems rather than silently modifying committed source files.

This keeps the validation process predictable and ensures that developers review the changes they intend to merge.

The exact order of these checks depends on the engineering requirements of the project.

## 15. Architectural Considerations

Prettier does not define or enforce an application's architecture.

However, it indirectly supports architectural maintainability by reducing unnecessary inconsistencies.

In large applications containing multiple features, shared components, infrastructure modules, and domain services, consistent formatting makes it easier for developers to navigate unfamiliar parts of the codebase.

It also improves code review by reducing changes unrelated to functionality.

For example, a modification to a banking transaction service should ideally contain differences related to the transaction behaviour rather than unrelated indentation or quote changes.

When introducing Prettier into an existing project, it may be beneficial to separate repository-wide formatting changes from functional changes.

This helps preserve the clarity of Git history.

Recommended practices include:

- Maintain a shared and version-controlled configuration.
- Prefer a consistent Prettier version.
- Avoid unnecessary configuration overrides.
- Exclude generated files.
- Separate formatting responsibilities from linting responsibilities.
- Use automatic formatting during development.
- Use read-only formatting checks in CI/CD.
- Keep large formatting changes separate from functional modifications.

## 16. Advantages and Limitations

Prettier provides several advantages:

- Consistent code presentation.
- Reduced formatting discussions.
- Cleaner pull requests.
- Improved readability.
- Integration with development environments.
- Support for multiple file types.
- Automated formatting validation.

However, it also has limitations:

- It does not detect incorrect business logic.
- It does not verify type safety.
- It does not detect every programming mistake.
- It does not enforce architectural boundaries.
- Its formatting decisions may differ from individual preferences.
- Introducing it into an existing project may create large initial formatting differences.

Prettier should therefore be understood as a complementary development tool rather than a complete code-quality solution.

In Next.js applications, its greatest value comes from maintaining consistent source-code presentation while allowing TypeScript, ESLint, testing tools, and the framework itself to handle their respective responsibilities.
