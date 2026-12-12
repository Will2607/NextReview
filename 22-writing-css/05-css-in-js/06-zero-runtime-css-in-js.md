# Zero-runtime CSS-in-JS

Zero-runtime CSS-in-JS keeps style definitions in TypeScript and turns them into CSS during the build. Components then consume generated class names. The styling library does not need to evaluate those definitions in the browser in order to produce the CSS.

This chapter focuses on **Vanilla Extract**. Panda CSS and StyleX are introduced conceptually at the end. No implementations are created for those libraries.

## Why zero-runtime solutions emerged

Runtime CSS-in-JS made component styling expressive, but it also placed style generation in the render path. Applications that already server-render, stream, and hydrate had to collect and insert that CSS carefully. Client bundles carried the styling runtime. Frequently changing interpolations could create extra rules.

Zero-runtime tools emerged to keep the authoring benefits that teams liked — colocation, TypeScript, tokens, and variants — while delivering CSS as static assets.

The goal is not to eliminate JavaScript from the application. The goal is to eliminate runtime style generation as the way CSS is produced.

## Static style extraction

Static extraction means the build reads style modules and writes CSS files. The extracted CSS contains ordinary selectors, media queries, pseudo-classes, and custom properties.

Because extraction happens ahead of the request, the browser can load the CSS as a stylesheet. The first paint does not depend on a styling runtime inserting rules after JavaScript executes.

Extraction only works for styles the build can evaluate. That constraint shapes the API.

## Build-time evaluation

Build-time evaluation runs the style module in the compiler context. It resolves imported tokens, composes style objects, and expands variants into rules.

The evaluation must not depend on request data, component props, or browser APIs. A flight price received from a search response cannot be baked into a class during the build. The price can still be rendered as text. A visual state that depends on a known category can select a class that the build already created.

## Type-safe style definitions

Vanilla Extract style definitions are TypeScript objects. Misspelled properties and invalid structures can be checked by the type system before the CSS is emitted.

Type safety also applies to variants and theme contracts. A fare category union can be used as the key of a variant map, so a missing category becomes a type error rather than an unstyled badge.

## Generated CSS assets

The output of extraction is CSS assets owned by the application build. Those assets participate in normal stylesheet loading and caching.

The generated CSS is an artifact. Authors maintain the `.css.ts` sources and the components that import the exported class names.

## Generated class names

Each extracted style receives a generated class name. The style module exports that name as a string. Components apply the string through `className`.

Generated names provide local scoping similar to CSS Modules. The authored export name is the stable contract. The generated string is an implementation detail, although development identifiers can include readable prefixes depending on plugin configuration.

## Design tokens

Design tokens in Vanilla Extract are usually CSS custom properties or shared constant values used while styles are defined. Custom properties are especially useful for themes, because the class can stay the same while the assigned variable values change.

Tokens should still follow primitive, semantic, and component layers. A flight card should consume surface and text roles rather than inventing a private palette.

## Theme contracts

A theme contract describes the shape of theme values without necessarily assigning one appearance. Vanilla Extract can create that shape with `createThemeContract`, and `createTheme` can assign values for a concrete theme.

The contract is what keeps light and dark themes aligned. Every theme class must provide the values the contract requires. Styles read the contract's variable references, not a specific theme's literal colors.

## CSS Custom Properties

Vanilla Extract themes are implemented with CSS custom properties. `createTheme` returns a class and a set of variable references. Applying the class assigns the variables on that element and its descendants. Style rules read those variables.

Custom properties also represent runtime values that cannot be extracted as fixed declarations. A component can set a variable through `style` or through a supported dynamic API, and the extracted rule can read it.

## Static variants

Static variants are named styles generated at build time. `styleVariants` creates one class, or one composed class set, for each variant name.

Fare categories are static variants. The build emits the Economy, Premium Economy, Business, and First Class treatments. The component later selects one of them.

## Runtime selection of static classes

Runtime selection chooses among classes that already exist:

```tsx
className={`${flightCard} ${fareCategory[fare]}`}
```

The selection can depend on props. The CSS does not change. This is the intended dynamic behavior for a finite set of appearances.

## What Vanilla Extract is

Vanilla Extract is a styling library that authors CSS in TypeScript and extracts that CSS at build time. It provides typed style objects, composition, variants, themes, and generated class names.

It solves the problem of wanting CSS-in-JS colocation and typing without shipping a runtime style generator. It works by evaluating `.css.ts` modules during compilation and exposing the resulting class names to application code.

## The purpose of .css.ts files

A `.css.ts` file is a style module. It is evaluated at build time by the Vanilla Extract integration. Its exports are class names, variable references, and other static styling results.

The file can use TypeScript and import other style modules. It should not render React, read component props, or call browser APIs.

### Difference from a normal TypeScript module

A normal TypeScript module is part of the application runtime or the server render. It can compute values from request data and export functions used by components.

A `.css.ts` module is a build-time style definition. Its purpose is to produce CSS and static references. Treating it like an ordinary runtime module misses the extraction requirement.

### Difference from a CSS Module file

A CSS Module is authored as CSS, or as Sass that compiles to CSS. The bundler scopes its class names and exports a mapping object.

A `.css.ts` file is authored as TypeScript objects. The Vanilla Extract compiler produces the CSS and the class names. The component imports named exports rather than a CSS Module mapping.

### Difference from a Styled Components declaration

A Styled Components declaration creates a React component that evaluates styles at runtime and applies generated classes internally.

A Vanilla Extract style exports class names. The React component remains a normal component that assigns those names to `className`. The style definition does not create the component.

## The style API

`style` creates a locally scoped class for a style rule.

```ts
import { style } from "@vanilla-extract/css";

export const flightCard = style({
  display: "flex",
  flexDirection: "column",
});
```

The object can include simple pseudo selectors, media queries, and custom property assignments. Numeric values follow Vanilla Extract's style object conventions and are emitted as CSS.

`style` can also compose other classes by accepting an array. Composition reuses existing rules while still exporting one class name for the composed result.

## The styleVariants API

`styleVariants` creates a collection of named style rules. It is the usual mapping from a component prop to a generated class.

```ts
import { styleVariants } from "@vanilla-extract/css";

export const fareCategory = styleVariants({
  economy: { background: "var(--fare-economy-background)" },
  business: { background: "var(--fare-business-background)" },
});
```

The consuming component indexes the exported object with the current variant name. Each entry is already a class name string.

## The createTheme API

`createTheme` creates a locally scoped theme class and theme variable references.

```ts
import { createTheme } from "@vanilla-extract/css";

export const [airlineThemeClass, vars] = createTheme({
  color: {
    brand: "#0b3a6e",
  },
});
```

The generated theme class assigns the custom properties. The variable references are the names styles use when reading those properties. A second theme can reuse the same contract and assign different values.

`examples/vanilla-extract/tokens.css.ts` creates the airline theme class and exports the variable references. The consumer must apply the theme class on an ancestor, or the variables will not have the values the styles expect.

## Theme contracts conceptually

A theme contract is the shared shape of theme variables. Styles depend on that shape. Theme classes supply values for it.

This separation lets a design system change a theme value without rewriting every component rule. It also lets a dark theme provide the same variables with different assignments.

## Responsive styling

Responsive rules are written in the style object, typically under `@media`.

```ts
export const flightCard = style({
  display: "flex",
  flexDirection: "column",
  "@media": {
    "screen and (min-width: 48rem)": {
      flexDirection: "row",
    },
  },
});
```

The media query is extracted into CSS. It does not run as JavaScript when the viewport changes. The browser applies the matching rule.

## Selectors

Selectors express relationships that a single element declaration cannot. Vanilla Extract supports selectors in the style object, including relationships to the generated class.

Selectors should stay local to the component's responsibility. A flight card can style its own selected state. It should not reach across the page to restyle unrelated checkout controls.

## Pseudo-classes

Pseudo-classes such as `:hover`, `:focus-visible`, and `:disabled` are part of the extracted CSS.

```ts
export const flightCard = style({
  ":focus-visible": {
    outline: "2px solid #1d4ed8",
    outlineOffset: "2px",
  },
});
```

Keyboard focus must remain visible. Hover can reinforce an interactive card, but the card's information must remain available without hover.

## Style composition

Composition combines base styles with additional rules. A fare variant can include the shared badge structure and then add category colors. Composition avoids copying the base declarations into every variant.

## Design token consumption

Style rules consume tokens by reading exported variable references.

```ts
export const flightCard = style({
  background: vars.color.surface,
  color: vars.color.text,
  padding: vars.space.md,
});
```

The rule does not hard-code the theme's current color. It reads the variable that the applied theme class assigns.

## Generated CSS classes

The exported values used by components are class name strings. A component can combine them:

```tsx
<article className={`${airlineThemeClass} ${flightCard}`}>
```

The theme class must be present for theme variables to resolve as intended. Applying only the component class leaves the variables without the theme assignment, unless an ancestor already applied the theme class.

## Integration with React components

A React component imports the generated classes and applies them to semantic elements. The component owns markup, accessibility, and class selection. The style module owns CSS generation.

Because the import is a class name, the component does not need a styling runtime to produce the CSS. That is why importing a generated Vanilla Extract class does not inherently require a Client Component.

## Styles must be statically extractable

If a style depends on a runtime prop value that is not a finite selection, it cannot be extracted as that value's CSS. The style module must remain evaluable at build time.

Runtime values can be represented by:

- Selecting a pre-generated variant class.
- Setting a CSS custom property that an extracted rule reads.
- Using a supported dynamic styling mechanism when the library and integration provide one.

The flight card example uses selection for fare category and theme variables for shared appearance. It does not generate styles from props at runtime.

## Practical flight card example

### tokens.css.ts

`examples/vanilla-extract/tokens.css.ts` defines brand colors, semantic colors, spacing, typography, and border radius. It exports the generated theme class and the theme variable references.

The theme class is what the component applies. The variable references are what style rules read. Those two exports have different responsibilities, and both are required for themed styling to work.

### FlightCard.css.ts

`examples/vanilla-extract/FlightCard.css.ts` defines:

- Base card styles.
- Responsive layout rules.
- Fare category variants.
- Accessible interaction states, including focus visibility.
- Consumption of shared theme values.

Every exported class has one responsibility: the card container, the route text, the price, the fare badge base, or a fare variant. The file does not read browser APIs or component props during extraction.

### FlightCard.tsx

`examples/vanilla-extract/FlightCard.tsx` consumes the generated classes. It presents airline, flight number, origin, destination, fare category, and price.

It imports the generated classes, selects the pre-generated fare variant, and applies the theme class. The markup uses semantic HTML and visible text labels. The component does not include `"use client"` and does not generate styles at runtime. It is written to remain compatible with Server Component usage.

## Next.js integration

Vanilla Extract requires bundler integration in Next.js. The following packages are documented only as a reference. This collection does not install them.

```bash
npm install @vanilla-extract/css
npm install -D @vanilla-extract/next-plugin
```

`createVanillaExtractPlugin` wraps the Next.js configuration and teaches the build how to process Vanilla Extract style modules and emit their CSS.

Illustrative configuration, shown only in documentation:

```ts
import type { NextConfig } from "next";
import { createVanillaExtractPlugin } from "@vanilla-extract/next-plugin";

const withVanillaExtract = createVanillaExtractPlugin();

const nextConfig: NextConfig = {};

export default withVanillaExtract(nextConfig);
```

The currently documented plugin supports Next.js 16 or newer. Webpack and Turbopack integrations are both available, and Turbopack support is currently documented as experimental.

### unstable_turbopack

Turbopack support is experimental. Its API is unstable and may change in non-major versions. It may not handle every feature supported by Next.js.

`unstable_turbopack.mode` controls Turbopack configuration:

- `off` is the default. The plugin does not configure Turbopack and uses the Webpack path.
- `auto` enables the Turbopack configuration.
- `on` force-enables the Turbopack configuration.

Because Next.js 16 uses Turbopack by default, a manual integration that intends to keep Turbopack must activate the experimental support explicitly. The documented activation looks like this:

```ts
import { createVanillaExtractPlugin } from "@vanilla-extract/next-plugin";

const withVanillaExtract = createVanillaExtractPlugin({
  unstable_turbopack: { mode: "auto" },
});

export default withVanillaExtract({});
```

By default, the Turbopack integration processes `**/*.css.{js,cjs,mjs,jsx,ts,tsx}` files. `unstable_turbopack.glob` can narrow that set.

If the application already manages `turbopack.rules` for the same file globs, the plugin may throw to avoid rule conflicts. In that case, the documented response is to set `mode: "off"` and apply Turbopack configuration manually.

Do not claim full feature parity with Webpack. Experimental Turbopack support may lag or differ. Integration status may change between plugin versions.

Webpack remains the alternative when required. Next.js can opt out of Turbopack with the `--webpack` flag. This collection does not modify bundler configuration.

If a dependency styles its components with Vanilla Extract and ships uncompiled TypeScript style modules, that package may need to be listed in `transpilePackages` so Next.js compiles those styles. That is an integration concern for packaged design systems, not something this collection configures.

## Panda CSS

Panda CSS is a build-time styling engine. It generates atomic CSS from the styles authors write, including `css()` calls, style props, conditions, and recipes with variants. Tokens, semantic tokens, and themes are part of its design-system model.

Architecturally, Panda emphasizes atomic reuse: many components share small generated declarations. The build extracts those declarations into CSS. Runtime cost for style generation is avoided, and the generated system is typed.

Panda still requires its own extraction pipeline and generated system output. It is a different ownership model from component-scoped Vanilla Extract classes, even though both are build-time approaches.

## StyleX

StyleX authors styles in a colocated, object-like form and compiles them toward atomic CSS. The documented goal is to combine inline-style ergonomics with the predictability of atomic CSS.

Architecturally, StyleX also treats static extraction as the source of CSS. Runtime selection and composition happen against compiled results rather than by generating arbitrary CSS strings during render.

StyleX has its own compiler and constraints. It is introduced here so the zero-runtime category is not mistaken for a single library.

## Advantages and limitations

Zero-runtime styling delivers static CSS, typed definitions, and Server Component friendly class imports when the integration supports them. It requires build configuration and statically extractable styles.

The limitation is flexibility at render time. Values that are not known at build time need selection, custom properties, or another explicit dynamic mechanism. Experimental bundler support can also constrain how the application is built.

## Architectural implications

Use Vanilla Extract when the design system can be expressed as static styles, tokens, and variants, and when CSS should ship as extracted assets. Keep `.css.ts` files free of runtime data. Apply theme classes at a known boundary. Select variants instead of interpolating open-ended values.

The next chapter compares these approaches as architecture and closes the Writing CSS category.
