# Sass in Next.js 16

## Built-in support versus the compiler package

Next.js documents **built-in support** for Sass **after** the `sass` package is installed. Framework support means the bundler knows `.scss`, `.sass`, `.module.scss`, and `.module.sass`. The **compiler** is still the `sass` dependency. Built-in integration is not the same as shipping Dart Sass inside Next.js without that package.

This repository does **not** install `sass`. The following command is **documentation only**:

```bash
# Do not run this as part of the lesson collection.
npm install -D sass
```

## File extensions

`.scss` uses SCSS syntax. `.sass` uses indented syntax. `.module.scss` and `.module.sass` are **CSS Modules** written in Sass: compile Sass first, then apply local class-name generation.

## Global Sass

A global entry such as `app/globals.scss` may `@use` the design system and emit document rules. The recommended convention is to import that file from the **root layout**:

```tsx
import "./globals.scss";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

This snippet is illustrative. Do not replace this repository’s real `app/layout.tsx`.

## Component-level Sass Modules

```tsx
import styles from "./FlightCard.module.scss";

export function FlightCard() {
  return <article className={styles.card} />;
}
```

`styles.card` is the generated class string, as in the CSS Modules lesson. `BookingSummary.module.scss` follows the same pattern. Shared design-system modules are reached with relative `@use` paths (`../design-system`), not with React imports.

## Combining Sass and CSS Modules

Sass provides authoring features. CSS Modules provide **local class names**. Both can apply to one file. Global `.scss` files do **not** hash class names.

## Processing pipeline

```text
Conceptual Sass + CSS Modules pipeline

SCSS source
    |
    v
Sass preprocessing
    |
    v
CSS Modules processing, when applicable
    |
    v
Application CSS assets
    |
    v
Browser rendering
```

**SCSS source** is the file the bundler discovered through an import. **Sass preprocessing** expands modules, mixins, and nesting into CSS. **CSS Modules processing** runs when the filename is a module; it rewrites local class selectors and builds the `styles` mapping. **Application CSS assets** are the chunks Next.js emits. **Browser rendering** is ordinary CSS.

This diagram is a **responsibility** model. It is **not** a guaranteed internal loader order for every bundler version.

## Server and Client Components

Server Components and Client Components may both import Sass. Importing `FlightCard.module.scss` does **not** require `"use client"`. Add that directive only when the component needs client-side React capabilities (state, events, browser APIs). Styling is not a rendering boundary.

## Turbopack

**Turbopack is the default bundler in Next.js 16** for development and production builds. Sass is supported. Webpack remains available when a project opts into it.

Turbopack does **not** support **custom JavaScript Sass functions** supplied through `sassOptions.functions`, because its architecture cannot execute those JavaScript callbacks. That limitation is **not** a ban on Sass `@function` declarations, which the Sass compiler evaluates itself.

Webpack historically accepted a `~` prefix for `node_modules` Sass imports. Turbopack does not support that tilde syntax; import package files without it.

Turbopack’s Lightning CSS step uses **5** digits of decimal precision; webpack’s Sass/CSS path has used **10**. Calculated values such as `line-height` can differ slightly across bundlers.

## sassOptions

Optional configuration lives in `next.config` as `sassOptions`. Next.js types `implementation`; other Sass options are passed through. `implementation` can select another Sass implementation, for example `sass-embedded`, if that package is present. `additionalData` can prepend Sass text to every file.

```ts
// Illustrative only. Do not add this to the repository.
const nextConfig = {
  sassOptions: {
    additionalData: `$var: red;`,
    // implementation: "sass-embedded",
  },
};
```

Do not create or modify actual Next.js configuration files in this collection.

## Sass variable exports

Next.js supports exporting Sass variables from CSS Module files via `:export`:

```scss
$primary-color: #64ff00;

:export {
  primaryColor: $primary-color;
}
```

```tsx
import variables from "./variables.module.scss";

export default function Page() {
  return <h1 style={{ color: variables.primaryColor }}>Hello, Next.js!</h1>;
}
```

This is a framework feature for reading compile-time values in JavaScript. Prefer CSS custom properties when the value must change at runtime.

## Manual integration (do not perform here)

1. In an **isolated** Next.js learning app, install `sass` as a development dependency if it is missing.
2. Copy or reference `examples/design-system`, `globals.scss`, and the component files, preserving relative `@use` paths.
3. Import `globals.scss` from that app’s root layout **in addition to** understanding existing global CSS.
4. Render `FlightCard` and `BookingSummary` from a temporary page.
5. Do not replace production configuration wholesale.
6. Remove temporary files after inspection.

Examples in this collection were **not** compiled or executed.
