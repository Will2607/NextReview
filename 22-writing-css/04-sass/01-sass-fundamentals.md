# Sass Fundamentals

## What a CSS preprocessor is

A **CSS preprocessor** is a program that reads a stylesheet language **richer than CSS**, then writes **ordinary CSS**. Authors work in the richer language. Browsers never see it. The contract is: source in, CSS out, then the browser applies cascade, specificity, and inheritance exactly as in the Global CSS lesson.

Sass is the preprocessor this lesson studies. It is not a runtime styling engine, not CSS-in-JS, and not a replacement for CSS Modules.

## Why preprocessors were introduced

For many years CSS lacked first-class variables, nesting, and a module system. Teams copied hex colors, repeated vendor prefixes, and invented naming conventions to keep large sheets understandable. Preprocessors filled those gaps **at compile time**. Sass became widely used because it offered variables (`$brand`), nested selectors, mixins, and file imports while still emitting CSS that older browsers could parse.

## Historical limitations that motivated Sass

Without variables, a brand blue lived as a literal in dozens of rules. Changing it was a search-and-replace. Without nesting, BEM-like selectors were written in full. Without mixins, a focus ring was copied. Without partials, one `styles.css` grew until ownership was unclear. Those were **authoring** problems. The browser’s job did not change.

## How modern CSS has evolved

CSS now has **custom properties** (`--brand`), **nesting**, **`@layer`**, **`color-mix()`**, container queries, and wide support for Grid and Flexbox. Many historical Sass advantages are now native. That does not make Sass obsolete in every codebase: large design systems still use Sass maps, functions, and `@use` graphs. It does mean new projects should ask whether native CSS already solves the problem.

## Which problems Sass still helps solve

Sass still helps when you need **compile-time** computation (maps of fare colors, spacing lookups that error on unknown keys), **shared mixins** that emit consistent focus rings, and **module boundaries** for a design system. It does not help with **runtime** theme switches; CSS custom properties do that better. It does not scope class names; CSS Modules do that.

## Sass versus SCSS syntax

Sass supports two syntaxes. **SCSS** (`.scss`) is a **superset of CSS**: braces and semicolons, so valid CSS is valid SCSS. **Indented Sass** (`.sass`) uses indentation instead of braces. Next.js accepts both. This collection uses **SCSS**, which Next.js documentation recommends as the starting point because it does not require learning the indented syntax.

```scss
// SCSS
.card {
  padding: 1rem;
}
```

```sass
// Indented Sass
.card
  padding: 1rem
```

## Dart Sass

**Dart Sass** is the **primary, actively maintained** Sass implementation. Ruby Sass and LibSass are discontinued. Modern features such as `@use` exist in Dart Sass. Next.js uses the `sass` package (Dart Sass) by default. The public Sass site currently lists Dart Sass **1.109.0** as a current release; this collection does not pin or install a version.

## Source files and generated CSS

Authors commit `.scss` files. The compiler emits `.css` (or an in-memory CSS string that the bundler treats as CSS). Sass variables, mixin definitions, and function bodies **disappear**. Selectors, properties, media queries, custom properties, and `calc()` **remain** for the browser.

## Compile-time processing

Compilation happens **before** the browser loads the sheet: during `next dev`, `next build`, or a standalone `sass` invocation. Changing a `$variable` requires a rebuild of that stylesheet. Changing a CSS custom property can happen at runtime.

```text
Sass compilation pipeline

SCSS source files
    |
    v
Sass compiler
    |
    v
Standard CSS
    |
    v
Browser rendering
```

**SCSS source files** are the authoring input, including `@use` of other modules. The **Sass compiler** resolves modules, evaluates variables and functions, expands mixins and nesting, and writes CSS. **Standard CSS** is what bundlers minify and what browsers download. **Browser rendering** matches selectors and paints; it has no knowledge of `$brand-primary`.

## Browser compatibility

Compatibility is the compatibility of the **generated CSS**, not of Sass syntax. If compilation emits `color-mix()` or nesting that you asked Sass to leave intact, target browsers must support those CSS features. Sass itself does not polyfill the cascade.

## Sass compilation and application bundling

In Next.js, Sass compilation is a **build step** inside the bundler pipeline. Turbopack (default in Next.js 16) compiles Sass, then treats the result as CSS (and as a CSS Module when the filename is `.module.scss`). Development recompiles changed files. Production compiles, then minifies and chunks CSS as usual. Sass does not run in the passenger’s browser.

## Equivalent SCSS and CSS

```scss
$brand-primary: #1746a2;

.flight-card {
  color: $brand-primary;

  .title {
    font-weight: 600;
  }
}
```

Expected shape of the CSS (illustrative):

```css
.flight-card {
  color: #1746a2;
}

.flight-card .title {
  font-weight: 600;
}
```

`$brand-primary` is gone. Nesting became a descendant selector. See `examples/fundamentals/` for a fuller pair. That CSS file is a hand-written illustration, not compiler output from this repository.

## Sass is not a browser JavaScript engine

There is no Sass VM in Chrome. If a `$variable` appears in DevTools, compilation did not run or the wrong file was served.

## Sass does not guarantee smaller or faster stylesheets

Mixins **copy** declarations into every including selector. Nested selectors can become long. Unused rules still ship if they were compiled. Smaller CSS comes from design discipline, not from the `.scss` extension.

## Native CSS, Sass, CSS Modules, and Tailwind CSS

The following table **supports** the comparison; it does not replace it.

| Approach | Primary problem it addresses | When evaluation happens |
| --- | --- | --- |
| Native CSS | Presentation language the browser understands. | Runtime in the browser. |
| Sass | Authoring: variables, mixins, modules, compile-time math. | Compile time, then CSS. |
| CSS Modules | Accidental global class-name collisions. | Build-time rename, then CSS. |
| Tailwind CSS | Utility-first authoring and generated atomic rules. | Build-time scan and generate, then CSS. |

These tools solve **different** problems and **can coexist**: Sass can feed CSS Modules; Tailwind can sit beside a small Sass design-system file. Coexistence is optional. Prefer the smallest set that matches the product.
