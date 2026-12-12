# Sass in Next.js

**Sass** is a stylesheet language that extends CSS with compile-time features: variables, nesting, mixins, functions, and a module system. A **Sass compiler** reads those source files and writes **standard CSS**. The browser never executes Sass. It only receives the CSS that compilation produced.

This collection studies Sass from a conceptual, practical, and architectural point of view, including how **Next.js 16** App Router integrates `.scss` / `.sass` files and **Sass Modules** (`.module.scss`). The App Router demo in this repository uses Next.js **16.3.3**. The collection is **educational**. It does **not** add project dependencies, does **not** change `next.config`, and does **not** compile or run the examples. The files under `examples/` are **reference implementations** for optional **manual** integration into an existing Next.js learning application that already has (or will separately receive) the `sass` package.

## Learning objectives

After working through this collection you should be able to explain why preprocessors existed, what modern CSS already covers, how Dart Sass compiles SCSS, how `$variables` differ from CSS custom properties, how mixins differ from functions, how `@use` / `@forward` organize a design system, and how Next.js combines Sass with CSS Modules. You should also be able to decide when Sass is unnecessary.

## Prerequisites

You should already understand Global CSS (cascade, specificity, inheritance, custom properties), CSS Modules (local class mappings), and the idea of Tailwind utilities. React Server Components versus Client Components matters for the Next.js chapter: importing a stylesheet does not require `"use client"`.

## Recommended reading order

1. `01-sass-fundamentals.md` — preprocessors, syntax, compilation.
2. `02-variables-and-nesting.md` — `$` versus `--`, nesting, `&`.
3. `03-mixins-and-functions.md` — emitting CSS versus returning values.
4. `04-partials-and-module-system.md` — `@use`, `@forward`, partials.
5. `05-sass-in-nextjs.md` — Next.js 16, Turbopack, Sass Modules.
6. `06-architecture-and-best-practices.md` — scale, anti-patterns, decisions.
7. `examples/` — read SCSS beside the TypeScript that consumes it.

## Collection structure

```text
22-writing-css/04-sass/
├── README.md
├── 01-sass-fundamentals.md
├── 02-variables-and-nesting.md
├── 03-mixins-and-functions.md
├── 04-partials-and-module-system.md
├── 05-sass-in-nextjs.md
├── 06-architecture-and-best-practices.md
└── examples/
    ├── fundamentals/     standalone SCSS and illustrative CSS
    ├── design-system/    tokens, mixins, functions, public index
    ├── global-styles/    globals.scss foundations
    └── components/       FlightCard and BookingSummary + .module.scss
```

## Practical examples

`fundamentals/styles.scss` demonstrates variables, nesting, mixins, a function, and a media query. `fundamentals/compiled.css` is an **illustrative expected** CSS result written by hand; it was **not** produced by running a compiler.

The design-system partials define tokens, lookup functions, and mixins, then `@forward` them from `_index.scss`. `globals.scss` copies compile-time tokens into CSS custom properties. `FlightCard` and `BookingSummary` are presentational Server Components that import `.module.scss` files.

## Relationship with earlier CSS lessons

**Global CSS** remains the right place for document foundations. Sass can author those foundations (`globals.scss`) without changing the browser model. **CSS Modules** still hash class names; `.module.scss` is Sass **plus** that transform. **Tailwind CSS** generates utilities from scanned class strings; it is a different organization of CSS, not a Sass replacement. The technologies can coexist, but mixing many pipelines increases build complexity.

## Manual integration requirements

Next.js documents built-in Sass support **after** the `sass` package is installed. This repository does not install it. Integration steps live in `05-sass-in-nextjs.md`. Do not treat the examples as compiled or executed unless you later compile them yourself in an isolated app.

## Official references

- [Next.js: How to use Sass](https://nextjs.org/docs/app/guides/sass)
- [Next.js: sassOptions](https://nextjs.org/docs/app/api-reference/config/next-config-js/sassOptions)
- [Next.js: Turbopack](https://nextjs.org/docs/app/api-reference/turbopack)
- [Next.js: Upgrading to version 16](https://nextjs.org/docs/app/guides/upgrading/version-16)
- [Next.js: CSS](https://nextjs.org/docs/app/getting-started/css)
- [Sass documentation](https://sass-lang.com/documentation/)
- [Sass guide](https://sass-lang.com/guide/)
- [Sass variables](https://sass-lang.com/documentation/variables/)
- [Sass mixins](https://sass-lang.com/documentation/at-rules/mixin/)
- [Sass functions](https://sass-lang.com/documentation/at-rules/function/)
- [Sass @use](https://sass-lang.com/documentation/at-rules/use/)
- [Sass @forward](https://sass-lang.com/documentation/at-rules/forward/)
- [Sass built-in modules](https://sass-lang.com/documentation/modules/)
- [Sass breaking change: @import](https://sass-lang.com/documentation/breaking-changes/import/)
