# CSS-in-JS

**CSS-in-JS** is an architectural approach in which component styles are authored in JavaScript or TypeScript and then turned into CSS that the browser can apply. It is not a single library, a single runtime model, or a single integration strategy. Teams use the name for several related techniques: React inline styles, runtime libraries that generate class names and inject rules, and build-time tools that extract static stylesheets while keeping style definitions next to components.

This collection studies CSS-in-JS from a conceptual, practical, performance, and architectural point of view. It focuses on how different approaches interact with React rendering and with the **Next.js 16** App Router. The App Router demo in this repository uses Next.js **16.3.3** and React 19. The collection is **educational**. It does **not** add project dependencies, does **not** change `next.config`, and does **not** compile, test, or execute the examples. The files under `examples/` are **reference implementations** for optional **manual** integration into an existing Next.js learning application.

**Styled Components** and **Vanilla Extract** are the primary practical examples. Styled Components represents runtime CSS-in-JS. Vanilla Extract represents build-time, or zero-runtime, CSS-in-JS. Emotion, Styled JSX, Panda CSS, and StyleX are covered conceptually so that the architectural landscape is visible without additional implementations.

## Learning objectives

After working through this collection you should be able to:

- Explain what problem CSS-in-JS tries to solve, and why that problem is architectural rather than merely syntactic.
- Distinguish traditional stylesheets, React inline styles, CSS Modules, runtime CSS-in-JS, and build-time CSS-in-JS.
- Describe how runtime libraries evaluate styles, generate class names, inject CSS, and collect styles during server rendering.
- Describe how build-time tools statically extract CSS and leave only class references for the application to select at runtime.
- Author typed Styled Components with module-scope declarations, transient props, variants, and theme values.
- Explain design tokens, semantic tokens, component tokens, and why a design system should not couple every component to raw color values.
- Explain why React Server Components and Server-Side Rendering are different concepts, and how Client Components can still be rendered on the server before hydration.
- Describe the traditional Styled Components registry used for Client Component style collection during App Router SSR and streaming.
- Explain native Styled Components support for React Server Components, including the limits of context-based `ThemeProvider` usage.
- Author statically extractable Vanilla Extract styles and consume the generated class names from a Server Component.
- Choose a styling approach for an airline booking surface by weighing encapsulation, rendering compatibility, runtime cost, accessibility, and migration cost.

## Prerequisites

You should already understand:

- Global CSS: cascade, specificity, inheritance, and custom properties.
- CSS Modules: locally scoped class names and composition.
- Tailwind CSS: utility classes and design tokens expressed as utilities.
- Sass: compile-time variables, mixins, and Sass Modules.
- React components, props, and the difference between Server Components and Client Components.
- The Next.js App Router layout model, enough to understand where a style registry would be placed during manual integration.

CSS-in-JS builds on those topics. It does not replace them, and it is not universally superior to them.

## Recommended reading order

1. `01-css-in-js-fundamentals.md` — what CSS-in-JS is, why it emerged, and how inline styles differ from a complete library.
2. `02-runtime-and-build-time.md` — the two main execution models and their rendering implications.
3. `03-styled-components.md` — the runtime API, typed props, transient props, and module-scope declarations.
4. `04-dynamic-styles-and-theming.md` — tokens, themes, context, and CSS custom properties.
5. `05-css-in-js-in-nextjs.md` — App Router rendering, streaming, hydration, and the style registry.
6. `06-zero-runtime-css-in-js.md` — Vanilla Extract, static extraction, and conceptual notes on Panda CSS and StyleX.
7. `07-architecture-and-best-practices.md` — ownership, trade-offs, anti-patterns, and decision scenarios.
8. `examples/` — read each TypeScript file beside the chapter that explains it.

## Collection structure

```text
22-writing-css/05-css-in-js/
├── README.md
├── 01-css-in-js-fundamentals.md
├── 02-runtime-and-build-time.md
├── 03-styled-components.md
├── 04-dynamic-styles-and-theming.md
├── 05-css-in-js-in-nextjs.md
├── 06-zero-runtime-css-in-js.md
├── 07-architecture-and-best-practices.md
└── examples/
    ├── fundamentals/
    │   └── InlineStyles.tsx
    ├── styled-components/
    │   ├── FlightCard.tsx
    │   ├── FareBadge.tsx
    │   └── BookingButton.tsx
    ├── theming/
    │   ├── theme.ts
    │   ├── theme.d.ts
    │   ├── ThemeProvider.tsx
    │   └── PaymentSummary.tsx
    ├── nextjs-integration/
    │   └── StyledComponentsRegistry.tsx
    └── vanilla-extract/
        ├── tokens.css.ts
        ├── FlightCard.css.ts
        └── FlightCard.tsx
```

## Overview of practical examples

| Example | Role |
| --- | --- |
| `examples/fundamentals/InlineStyles.tsx` | Typed React inline styles for availability, status color, and booking progress. |
| `examples/styled-components/FlightCard.tsx` | Flight result card using module-scope styled elements, transient props, and responsive layout. |
| `examples/styled-components/FareBadge.tsx` | Discrete fare variants mapped from a typed union. |
| `examples/styled-components/BookingButton.tsx` | Semantic button with variants, disabled and loading states, and keyboard focus styles. |
| `examples/theming/theme.ts` | Shared light and dark airline theme contract. |
| `examples/theming/theme.d.ts` | Styled Components `DefaultTheme` module augmentation. |
| `examples/theming/ThemeProvider.tsx` | Client-side theme selection with a deterministic initial theme. |
| `examples/theming/PaymentSummary.tsx` | Themed payment summary that reads semantic tokens. |
| `examples/nextjs-integration/StyledComponentsRegistry.tsx` | Traditional App Router registry for Styled Components v6 Client Component SSR. |
| `examples/vanilla-extract/tokens.css.ts` | Vanilla Extract theme class and token references. |
| `examples/vanilla-extract/FlightCard.css.ts` | Statically extractable flight card styles and fare variants. |
| `examples/vanilla-extract/FlightCard.tsx` | Server Component compatible consumer of generated class names. |

These examples are study material. They are not wired into an application, and this collection does not claim that any of them was compiled, type-checked, tested, or executed.

## Runtime and build-time approaches

Runtime CSS-in-JS keeps a styling library in the JavaScript that runs while components render. The library evaluates style definitions, interpolates props or theme values, generates class names, and inserts CSS rules into the document. That work can happen during server rendering and again in the browser. Styled Components is the runtime example in this collection.

Build-time CSS-in-JS evaluates style definitions while the application is compiled. The compiler extracts CSS into stylesheets and replaces style definitions with class name references. At runtime, a component selects among classes that already exist. Vanilla Extract is the build-time example in this collection. Zero-runtime means that style evaluation and CSS generation do not happen in the component runtime. It does not mean that the application contains no JavaScript.

The distinction matters for bundle composition, server rendering, streaming, hydration, and how frequently changing values should be expressed. Chapter 2 develops that distinction in detail.

## Relationship with previously studied styling approaches

Global CSS places rules in a shared stylesheet. It is simple and cacheable, but names live in one namespace unless the team imposes conventions.

CSS Modules keep authored CSS while generating locally scoped class names. Styles remain in CSS files, and the component imports a mapping object.

Tailwind CSS expresses design decisions as utility classes. The styling language stays close to CSS, while composition happens in markup.

Sass adds compile-time structure to stylesheets. The browser still receives CSS, and Sass Modules combine that compilation with local scoping.

CSS-in-JS moves style authorship into the component language. That can improve colocation, prop-driven styling, and typed design tokens. It can also introduce runtime work, extra client boundaries, and library-specific server rendering requirements. The right choice depends on the surface being styled, the rendering model, and the design system already in use.

## Official documentation references

The following official sources were used as the technical baseline for this collection:

- Next.js CSS-in-JS guide: https://nextjs.org/docs/app/guides/css-in-js
- Next.js Server and Client Components: https://nextjs.org/docs/app/getting-started/server-and-client-components
- Next.js 16 upgrade guide: https://nextjs.org/docs/app/guides/upgrading/version-16
- Next.js Turbopack reference: https://nextjs.org/docs/app/api-reference/turbopack
- Next.js Compiler: https://nextjs.org/docs/architecture/nextjs-compiler
- React DOM common component props, including `style`: https://react.dev/reference/react-dom/components/common
- React `useInsertionEffect`: https://react.dev/reference/react/useInsertionEffect
- React `useContext`: https://react.dev/reference/react/useContext
- Styled Components documentation: https://styled-components.com/docs
- Styled Components basics: https://styled-components.com/docs/basics
- Styled Components advanced usage: https://styled-components.com/docs/advanced
- Styled Components API: https://styled-components.com/docs/api
- Styled Components FAQ: https://styled-components.com/docs/faqs
- Styled Components releases: https://styled-components.com/releases
- Vanilla Extract style API: https://vanilla-extract.style/documentation/api/style/
- Vanilla Extract styleVariants API: https://vanilla-extract.style/documentation/api/style-variants/
- Vanilla Extract createTheme API: https://vanilla-extract.style/documentation/api/create-theme/
- Vanilla Extract Next.js integration: https://vanilla-extract.style/documentation/integrations/next/
- Emotion introduction: https://emotion.sh/docs/introduction
- Panda CSS documentation: https://panda-css.com/docs
- StyleX documentation: https://stylexjs.com/docs/

The Vanilla Extract documentation index at https://vanilla-extract.style/documentation/ returned HTTP 404 when consulted for this collection. API and Next.js integration pages listed above were available and are the Vanilla Extract sources used here.

## Manual integration requirements

The examples require optional manual integration into an existing application. That integration is documented, not performed.

A Styled Components study integration would typically:

1. Install the library as a reference step: `npm install styled-components`.
2. Enable the Next.js compiler option `compiler: { styledComponents: true }`.
3. Place `StyledComponentsRegistry` around the root layout children when Client Component styles must be collected during server rendering.
4. Include `theme.d.ts` in the TypeScript program if themed Styled Components should see the airline theme shape.
5. Render themed client components under `ThemeProvider`.

A Vanilla Extract study integration would typically:

1. Install the packages as a reference step: `npm install @vanilla-extract/css` and `npm install -D @vanilla-extract/next-plugin`.
2. Wrap the Next.js configuration with `createVanillaExtractPlugin`.
3. Enable experimental Turbopack support explicitly if the application should keep Turbopack, because the plugin documents Turbopack mode `off` as the default.

Do not treat those steps as already completed in this repository.

## Version-specific compatibility considerations

Practical Styled Components examples use **v6.4.x** as the reference baseline. That baseline is a documentation choice. This repository does not install or pin the dependency.

- Styled Components **v6.0 through v6.2** use the traditional Client Component and style registry approach in the Next.js App Router.
- Styled Components **v6.3** introduces native React Server Component support. Styled component modules do not need `"use client"` solely because they use the library.
- React context-based theming has limitations in Server Components. `ThemeProvider` depends on React context, and Server Components cannot consume context.
- In **v6.3 through v6.7**, Server Components may emit their own inline style tags. A registry is still needed to collect styles from Client Components during SSR.
- **v6.4** adds `StyleSheetManager` support inside Server Components, `stylisPluginRSC` for child-index selectors affected by those inline style tags, and `createTheme()` for CSS variable theming that can work across Server Components and Client Components.
- Later versions may change registry, theming, and server style behavior. Styled Components v7 prerelease notes describe routing Server Component styles through the registry and removing inline style tags. Those later APIs are not the baseline for the examples.
- Styled Components v6 includes TypeScript definitions. Installing the outdated `@types/styled-components` package is not recommended for this version.

Next.js 16 uses Turbopack by default for development and production builds. Webpack remains available through the `--webpack` flag. Library compatibility depends on the specific library and version.

The currently documented Vanilla Extract Next.js plugin supports Next.js 16 or newer. Webpack and Turbopack integrations are both documented, and Turbopack support is currently documented as experimental. Integration status may change between plugin versions.

Emotion is listed by the Next.js CSS-in-JS guide as still working on App Router support. Styled JSX, Styled Components, Vanilla Extract, Panda CSS, and StyleX are listed among libraries supported in Client Components in the `app` directory. That listing describes Client Component support. It does not mean every library has the same Server Component behavior.
