
# Markdown and MDX in Next.js

## 1. Introduction

Modern web applications frequently contain information that is primarily editorial rather than transactional.

Examples include:

- Technical documentation.
- Help centres.
- Product guides.
- Frequently asked questions.
- Knowledge bases.
- Company policies.
- API documentation.
- Release notes.

Consider an airline reservation platform that publishes baggage policies, boarding instructions, cancellation conditions, and passenger requirements.

Implementing every article as a manually written React component would introduce unnecessary code and make content maintenance more dependent on application developers.

Markdown provides a simpler representation for structured textual content.

MDX extends this approach by allowing developers to combine Markdown with React components and JavaScript expressions.

Next.js supports this content-oriented development model through its official MDX integration.

## 2. What Is Markdown?

Markdown is a lightweight markup language designed to represent structured textual content using readable plain-text syntax.

Instead of writing HTML directly, authors can express headings, paragraphs, lists, links, and other document structures using simple notation.

For example:

    # Baggage Policy

    Passengers must comply with the baggage allowance
    associated with their selected fare.

    ## Important Information

    - Cabin baggage is subject to size restrictions.
    - Checked baggage depends on the selected fare.
    - Additional baggage may require a separate payment.

The original document remains readable even before it is transformed into HTML.

This makes Markdown particularly suitable for documentation and editorial content.

### 2.1. The problem Markdown solves

Without Markdown, a content author might need to write HTML elements directly.

For example:

    <h1>Baggage Policy</h1>
    <p>Passengers must comply with their baggage allowance.</p>

For large documents, this introduces additional markup that can make the source harder to read and maintain.

Markdown separates textual content from much of its presentation syntax.

### 2.2. Markdown rendering

Browsers do not interpret Markdown as structured HTML automatically.

A Markdown processor must analyze the document and transform its contents into a representation that can be rendered by the browser.

Conceptually:

    Markdown Document
            |
            v
     Markdown Processor
            |
            v
       HTML Structure
            |
            v
         Browser

The processor recognizes Markdown syntax and converts it into corresponding document elements.

For example, a Markdown heading becomes an HTML heading and a Markdown list becomes an HTML list.

## 3. What Is MDX?

MDX is a content format that combines Markdown with JSX and JavaScript expressions.

It allows authors to maintain the simplicity of Markdown while incorporating reusable components into their documents.

Consider a banking application's help centre explaining digital transfers.

A conventional Markdown article could describe the transfer process using headings and paragraphs.

An MDX article could additionally include:

- An interactive transfer calculator.
- A transaction status component.
- A reusable warning message.
- A fee comparison table.

For example:

    # Digital Transfers

    Transfer money securely between supported accounts.

    <TransferCalculator />

    <Callout>
      Transfer availability depends on your account type.
    </Callout>

The surrounding document remains readable as Markdown, while the embedded components provide additional functionality.

This is the primary difference between Markdown and MDX.

Markdown describes structured content.

MDX describes structured content that can also participate in a component-based application.

## 4. Markdown vs MDX

Markdown and MDX address different content requirements.

| Characteristic | Markdown | MDX |
| --- | --- | --- |
| Structured textual content | Supported | Supported |
| Headings, lists, and links | Supported | Supported |
| React components | Not natively supported | Supported |
| JSX expressions | Not natively supported | Supported |
| JavaScript imports and exports | Not natively supported | Supported |
| Interactive content | Requires additional integration | Supported through components |
| Content-authoring complexity | Lower | Higher |
| Suitable for untrusted content | With safe parsing and sanitization | Not appropriate for unrestricted code execution |

Markdown is usually sufficient when content is informational and does not require application components.

MDX becomes valuable when editorial content needs to interact with a React-based presentation system.

However, the additional capabilities of MDX also introduce additional technical and security responsibilities.

Using MDX for every document is not necessarily beneficial.

The appropriate format depends on the content's actual requirements.

## 5. How MDX Works

MDX must be compiled before it can be used as a component.

The compilation process transforms document syntax and JSX expressions into executable JavaScript.

A simplified workflow is:

    MDX Document
         |
         v
    MDX Parser
         |
         v
    Syntax Tree
         |
         v
    Content Transformations
         |
         v
    JavaScript / JSX Compilation
         |
         v
    React Component
         |
         v
    Rendered Application Content

The resulting React component can participate in the same rendering architecture as other application components.

This allows MDX documents to:

- Receive component mappings.
- Import reusable components.
- Be composed inside layouts.
- Participate in server-side rendering.
- Include interactive Client Components.

However, MDX does not make every document interactive automatically.

Interactivity depends on the components included in the document and their execution environment.

## 6. MDX Integration in Next.js

Next.js provides an official integration package named `@next/mdx`.

This package connects MDX compilation with the Next.js application build process.

It allows developers to render local MDX documents through:

- File-based routing.
- Static imports.
- Dynamic imports.

The integration also supports App Router and Server Components.

### 6.1. Installation reference

For an existing Next.js application, the packages commonly required for MDX integration include:

| Package | Responsibility |
| --- | --- |
| `@next/mdx` | Integrates MDX processing into Next.js. |
| `@mdx-js/loader` | Provides MDX compilation tooling. |
| `@mdx-js/react` | Provides React-related MDX integration. |
| `@types/mdx` | Provides TypeScript declarations for MDX-related usage. |

For example, an application using Next.js 16.0.0 could install:

    npm install @next/mdx@16.0.0 @mdx-js/loader @mdx-js/react
    npm install -D @types/mdx

The selected `@next/mdx` version should be compatible with the installed Next.js version.

These commands are provided only as integration references.

No dependencies are required for this standalone learning collection.

### 6.2. Framework configuration

The MDX integration is enabled through the Next.js configuration file.

The application configures the supported page extensions and applies the configuration wrapper provided by `@next/mdx`.

The `pageExtensions` option should preserve the existing extensions used by the application while introducing the additional MDX extension.

An important distinction is that `@next/mdx` processes `.mdx` files by default.

Support for ordinary `.md` files may require additional configuration. The official documentation describes extending the MDX file-matching expression when using webpack.

Developers should not assume that adding `md` to `pageExtensions` alone configures every required processing mechanism.

## 7. The mdx-components File

When using `@next/mdx` with App Router, Next.js requires an `mdx-components.tsx` or `mdx-components.js` file.

This file defines the global component mappings available to MDX documents.

It should be located at the application's root or inside the `src` directory when that directory contains the application.

For example:

    src/
    ├── app/
    ├── components/
    ├── content/
    └── mdx-components.tsx

The file exports a function named `useMDXComponents`.

This function returns the component mappings used when rendering MDX content.

Despite its name, this convention does not require the entire MDX rendering system to become a Client Component.

An empty component mapping can be sufficient to establish the required integration.

Custom mappings allow the application to replace or extend the default representation of document elements.

## 8. MDX and File-Based Routing

Next.js allows an MDX document to act directly as a route page.

Consider an airline application containing the following structure:

    app/
    └── help/
        └── baggage/
            └── page.mdx

The `page.mdx` file represents the content of the `/help/baggage` route.

This follows the same routing convention as a `page.tsx` file, provided the MDX integration is configured.

The browser does not receive the original document merely because the route is represented by an MDX file.

Next.js processes the document and renders the resulting application content.

### Advantages

- Simple organization for relatively small content collections.
- Direct relationship between content files and URLs.
- Compatibility with App Router layouts.
- Support for page-level metadata.

### Limitations

- Large content collections may introduce many route directories.
- Content organization can become closely coupled to URL structure.
- Shared content-management logic may become harder to centralize.

File-based MDX routing is useful when documents represent clearly defined individual pages.

## 9. Importing MDX into React Pages

An MDX document does not need to represent a route directly.

It can also be stored independently from the routing structure and imported into a React page.

For example:

    src/
    ├── app/
    │   └── help/
    │       └── payments/
    │           └── page.tsx
    └── content/
        └── payment-status.mdx

The React page controls the layout and can render the imported MDX component within its content area.

This separates content from routing and application presentation.

The React page may also include:

- Navigation.
- Access-control decisions.
- Related articles.
- Search functionality.
- Application-specific layouts.
- Additional interactive components.

This approach is particularly useful when editorial content is only one part of a more complex application page.

## 10. Dynamic MDX Routing

Applications with many articles may benefit from a centralized dynamic route.

Consider a banking help centre containing:

    src/
    ├── app/
    │   └── help/
    │       └── [slug]/
    │           └── page.tsx
    └── content/
        ├── payment-status.mdx
        └── transfer-limits.mdx

A single dynamic route can select the appropriate content document based on the requested slug.

For example:

    /help/payment-status
    /help/transfer-limits

The rendering workflow becomes:

    Incoming URL
         |
         v
    Dynamic Route
         |
         v
    Validate Content Slug
         |
         v
    Select MDX Document
         |
         v
    Render Article

The application should validate the requested slug against its known content collection before selecting a document.

Unknown slugs can be handled through Next.js's `notFound()` function.

A content registry or explicit import mapping can make this relationship easier to understand and control.

### Static generation

When the application knows its content slugs in advance, `generateStaticParams` can provide these values to Next.js.

This allows eligible article routes to be prerendered.

The approach is particularly useful for documentation sites and help centres where content is relatively stable.

However, MDX does not automatically guarantee static rendering.

The final rendering strategy also depends on the page's components, data requirements, and framework configuration.

## 11. Custom MDX Components

One of the main advantages of MDX is the ability to introduce reusable application components into editorial content.

Consider a healthcare platform that publishes patient information.

Several documents may need to display consistent informational notices.

Rather than duplicating the same HTML and CSS in every document, the application can define a reusable component named `Callout`.

An MDX document can then use:

    <Callout>
      Contact your healthcare provider for additional information.
    </Callout>

The component controls how the information is presented.

The document controls the information being communicated.

This separates editorial content from reusable presentation logic.

Other useful examples include:

- API request examples.
- Product comparison tables.
- Design system demonstrations.
- Interactive calculators.
- Status indicators.
- Code examples.
- Informational notices.

## 12. Global and Local Component Mappings

MDX allows developers to customize how document elements are rendered.

### 12.1. Global mappings

Global mappings define reusable presentation rules for all participating MDX documents.

For example, a project may map:

- Markdown headings to custom typography components.
- Markdown code blocks to syntax-highlighted components.
- Markdown links to a shared link implementation.
- Custom informational notices to a design system component.

These mappings are commonly defined through the `mdx-components.tsx` file.

The benefit is consistency across the entire content collection.

### 12.2. Local mappings

Local mappings allow a particular MDX document to receive component overrides when imported and rendered.

For example, a specific technical article may need a specialized code-block component.

Local mappings are useful when a document has presentation requirements that should not affect every other article.

### Architectural distinction

Global mappings define shared presentation standards.

Local mappings define presentation requirements for particular content.

Excessive local customization can undermine consistency, while excessive global customization can introduce unnecessary complexity.

The appropriate balance depends on the content architecture.

## 13. Server and Client Components in MDX

MDX integrates with the App Router rendering model.

An MDX document can render on the server and include Client Components when browser-side interactivity is required.

For example, a documentation article might contain:

- Static explanatory text.
- A server-rendered product information section.
- An interactive React calculator.

Conceptually:

    MDX Article
         |
         +-- Static Content
         |
         +-- Server Component
         |
         +-- Client Component
                |
                v
         Browser Interactivity

A Client Component may use React state, event handlers, and supported browser APIs.

That component must establish an appropriate client boundary, generally using the `use client` directive in its own source file.

The entire article does not need to become a Client Component simply because one embedded component requires interactivity.

This approach helps preserve the advantages of server rendering while limiting client-side JavaScript to the components that require it.

## 14. MDX Styling and Shared Layouts

Markdown and MDX describe content structure, but they do not automatically provide a complete visual design.

The application remains responsible for presenting that content consistently.

Styling can be applied using previously studied approaches, including:

- Global CSS.
- CSS Modules.
- Tailwind CSS.
- Sass.
- Custom React components.

Shared App Router layouts can also establish a consistent visual structure for documentation pages.

For example, a help centre layout may provide:

- Article typography.
- Content width.
- Navigation.
- Breadcrumbs.
- Related resources.

The MDX document then focuses primarily on article content.

This creates a useful separation:

    Layout
      -> Defines the page structure.

    Component Mapping
      -> Defines reusable presentation behaviour.

    MDX Document
      -> Defines the editorial content.

This organization improves maintainability because presentation changes can be introduced without rewriting every document.

## 15. Metadata and Frontmatter

Content-oriented applications commonly require information that describes documents rather than forming part of their visible article content.

Examples include:

- Title.
- Description.
- Publication date.
- Author.
- Category.
- Tags.
- Last update date.

This information is generally referred to as metadata.

### 15.1. Frontmatter

Frontmatter is a convention for placing structured metadata at the beginning of a content document.

A common representation uses YAML:

    ---
    title: Payment Status
    category: Payments
    author: Documentation Team
    publishedAt: "2027-01-01"
    ---

    # Payment Status

    Learn how to interpret payment transaction statuses.

The metadata can be used when generating article indexes, filtering documents, or configuring page information.

However, `@next/mdx` does not process YAML frontmatter automatically by default.

Additional tooling is required.

Common approaches include:

- `remark-frontmatter` to recognize frontmatter syntax.
- `remark-mdx-frontmatter` to transform frontmatter into MDX exports.
- `gray-matter` to extract structured frontmatter before further content processing.

Recognizing frontmatter syntax and converting its contents into application metadata are distinct responsibilities.

### 15.2. JavaScript exports

MDX supports JavaScript exports directly.

An MDX document can export information such as:

    export const articleInfo = {
      title: "Payment Status",
      category: "Payments"
    }

This is an alternative to YAML frontmatter.

When consuming custom named MDX exports from TypeScript, additional declaration information may be necessary to describe their structure.

### 15.3. Next.js page metadata

App Router also provides a page metadata system.

When an MDX file acts as a route page, it can export a supported `metadata` object containing information such as its title and description.

This should be distinguished from general editorial metadata.

Editorial metadata describes content for the application's internal content-management needs.

Next.js page metadata describes information used by the framework for document metadata and related presentation mechanisms.

## 16. Remark and Rehype

Remark and Rehype are ecosystems of tools and plugins used to process structured content.

They operate on different representations of a document.

### 16.1. Remark

Remark operates on Markdown-oriented syntax trees.

It can be used to:

- Recognize additional Markdown syntax.
- Process document metadata.
- Generate a table of contents.
- Transform Markdown document structures.

For example, `remark-gfm` introduces support for features associated with GitHub Flavored Markdown, including tables and task lists.

### 16.2. Rehype

Rehype operates on HTML-oriented syntax trees.

It can be used to:

- Add identifiers to headings.
- Transform HTML structures.
- Apply syntax highlighting.
- Sanitize supported HTML representations.
- Introduce presentation-related transformations.

For example, `rehype-slug` can add identifiers to headings, allowing documents to support direct navigation to particular sections.

### 16.3. Processing pipeline

A conceptual Markdown-to-HTML processing pipeline is:

    Markdown Source
           |
           v
    Markdown Syntax Tree
           |
           v
    Remark Transformations
           |
           v
    HTML-Oriented Syntax Tree
           |
           v
    Rehype Transformations
           |
           v
    HTML Output

In MDX processing, additional stages handle JSX, JavaScript expressions, and component compilation.

The official Next.js MDX integration coordinates the necessary processing internally.

Developers can introduce plugins when additional functionality is needed.

### Why plugins matter

Plugins allow applications to extend content-processing behaviour without requiring developers to manually transform every document.

For example, a technical documentation platform can assign identifiers to all headings automatically rather than requiring content authors to define them individually.

However, plugins also introduce dependencies, processing costs, and compatibility considerations.

Only plugins that satisfy genuine content requirements should be included.

## 17. Turbopack Compatibility

Turbopack is the default bundler for development and production builds in Next.js 16.

This is an important consideration when integrating MDX processing plugins.

Configurations written for webpack may not be directly compatible with Turbopack.

For example, the official MDX integration supports identifying Remark and Rehype plugins by their package names when using a compatible version with Turbopack.

A configuration may reference:

    remarkPlugins: ["remark-gfm"]

    rehypePlugins: ["rehype-slug"]

Plugin options must also satisfy the serialization requirements of the bundler integration.

Configurations that depend on JavaScript functions passed directly as non-serializable options may not be supported.

Developers should verify plugin compatibility against their installed Next.js and `@next/mdx` versions.

Next.js also documents a separate experimental Rust-based MDX compiler.

That compiler should not be confused with Turbopack itself, and its experimental status should be considered before adopting it in production.

## 18. Local and Remote Content

MDX content may originate from different sources.

### 18.1. Local content

Local documents are stored within the application's repository.

For example:

    content/
    ├── boarding-policy.mdx
    ├── payment-status.mdx
    └── cancellation-policy.mdx

This approach provides several benefits:

- Content changes can be reviewed through Git.
- Documents can be versioned alongside application code.
- The application can compile content during its build process.
- Content dependencies are easier to inspect.

The main limitation is that publishing content may require a repository change and a new deployment.

### 18.2. Remote content

Remote content is stored outside the application repository.

Potential sources include:

- Content management systems.
- Internal content services.
- Databases.
- External documentation repositories.

An application may retrieve content from one of these sources before processing it.

However, retrieving an MDX string is not the same as importing a local MDX module.

Remote MDX requires an appropriate compilation and rendering mechanism.

Its architecture must also account for:

- Content availability.
- Fetching failures.
- Caching.
- Content updates.
- Compilation costs.
- Trust and security requirements.

Remote MDX can improve editorial flexibility, but it introduces significantly more operational and security considerations than local, reviewed content.

## 19. Security Considerations

The security requirements of Markdown and MDX are different.

Markdown is primarily a textual markup format.

MDX supports JavaScript expressions, imports, and executable component code.

This makes unrestricted MDX fundamentally different from ordinary document content.

### 19.1. Untrusted MDX

Compiling and executing MDX from an untrusted source may expose the application to arbitrary code execution.

For example, an externally supplied MDX document could contain executable expressions that are unrelated to the intended article content.

If executed in a server environment, those expressions could operate with the capabilities available to that environment.

Remote MDX should therefore be processed only when its source and authors are trusted and appropriate controls exist.

### 19.2. HTML sanitization

HTML sanitization can help remove disallowed elements, attributes, and other dangerous content from an HTML representation.

This is useful when rendering untrusted Markdown.

However, HTML sanitization is not a JavaScript execution sandbox.

Sanitizing the HTML generated by MDX does not make unrestricted execution of untrusted MDX safe.

### 19.3. User-generated content

For user-generated content, a safer architectural approach is generally to use a restricted Markdown renderer with appropriate sanitization and URL policies.

Arbitrary JSX and JavaScript execution should not be enabled simply because an application needs rich-text content.

The distinction between trusted executable content and untrusted textual content must remain explicit.

## 20. Content-Oriented Application Architecture

In applications containing substantial editorial content, it can be useful to separate content, rendering, and application functionality.

For example:

    src/
    ├── app/
    │   └── help/
    │       ├── layout.tsx
    │       └── [slug]/
    │           └── page.tsx
    ├── content/
    │   ├── payments/
    │   └── accounts/
    ├── components/
    │   └── mdx/
    ├── lib/
    │   └── content/
    └── mdx-components.tsx

Each part has a specific responsibility.

| Area | Responsibility |
| --- | --- |
| `app/` | Routing and page composition. |
| `content/` | Editorial documents. |
| `components/mdx/` | Reusable content-oriented React components. |
| `lib/content/` | Content discovery, indexing, and metadata handling. |
| `mdx-components.tsx` | Global MDX component mappings. |

This organization is illustrative rather than mandatory.

Its purpose is to demonstrate how content can remain independent from navigation and reusable application functionality.

The same documentation components can then be shared across multiple articles without duplicating implementation logic.

## 21. Advantages and Limitations

Markdown and MDX provide several advantages for content-oriented applications:

- Readable document source.
- Separation of editorial content from presentation.
- Reusable content components.
- Integration with Next.js routing and layouts.
- Support for version-controlled documentation.
- Extensible content-processing pipelines.

However, there are also limitations:

- Additional compilation and configuration requirements.
- Plugin compatibility considerations.
- Greater complexity when managing remote content.
- Potential security risks when executing MDX.
- Additional client-side JavaScript when interactive components are used.
- The need to establish content and presentation boundaries.

Markdown is generally preferable for straightforward textual content.

MDX is particularly valuable when documents need to participate directly in a React component architecture.

The objective is to choose the simplest content representation that satisfies the application's requirements while preserving maintainability, rendering efficiency, and security.
