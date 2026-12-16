# Font optimization

Font optimization is the work of choosing type, delivering only the font data an interface needs, and keeping text readable while those resources load. It is not a single option on `next/font`. A booking screen, a payment summary, and a healthcare record can share a design system and still need different weights, scripts, and loading behavior.

This collection studies those responsibilities for **Next.js 16**, **React 19**, the App Router, modern CSS, and current browsers. It is educational. It does not create a Next.js application, does not download font files, and does not claim that any example was compiled, executed, or measured.

`next/font` is included in Next.js. It does not require a separate package installation. It can self-host fonts, generate CSS, preload selected faces, and adjust fallback metrics. Those mechanisms do not automatically guarantee optimal typography performance. The result still depends on which families, weights, styles, subsets, and routes actually use the font.

## Learning objectives

After working through this collection you should be able to:

- Distinguish a typeface, a font, a character, and a glyph.
- Explain how a browser discovers, matches, downloads, and paints a web font.
- Describe FOIT, FOUT, `font-display`, fallback metrics, and preloading without treating any one setting as universally correct.
- Explain what `next/font/google` and `next/font/local` do at build time and what the browser still does at runtime.
- Choose weights, styles, and subsets deliberately, and explain the limits of the `subsets` option.
- Organize typography tokens for a shared design system.
- Relate font loading to Core Web Vitals without claiming that font optimization fixes every metric.
- Decide when a system font stack is enough and when a self-hosted corporate font is justified.

## Prerequisites

You should already understand:

- React Server Components and Client Components.
- Next.js layouts, pages, and static compilation of module-level configuration.
- CSS cascade, custom properties, and the difference between global CSS, CSS Modules, Sass, Tailwind CSS, and CSS-in-JS.
- The Images and Videos collections: resource discovery, preloading, layout stability, and the difference between a hint and a guarantee.
- The idea of internationalization: a locale is not the same thing as a font subset.

## Recommended reading order

1. `01-font-fundamentals.md` — type, metrics, formats, variable fonts, and language coverage.
2. `02-browser-font-loading.md` — discovery, matching, `font-display`, fallback metrics, and preloading.
3. `03-next-font-module.md` — the Next.js font module, return values, and App Router scope.
4. `04-google-fonts.md` — `next/font/google`, subsets, axes, and build-time downloads.
5. `05-local-fonts.md` — `next/font/local`, licensing, and enterprise asset ownership. Code stays in Markdown.
6. `06-typography-and-design-systems.md` — tokens, multiple families, numeric figures, and styling systems.
7. `07-performance-and-accessibility.md` — critical path, Core Web Vitals, and readable text.
8. `08-architecture-and-best-practices.md` — ownership, anti-patterns, and product decisions.
9. `examples/` — read each file beside the chapter that explains it.

## Collection structure

```text
23-optimizations/03-fonts/
├── README.md
├── 01-font-fundamentals.md
├── 02-browser-font-loading.md
├── 03-next-font-module.md
├── 04-google-fonts.md
├── 05-local-fonts.md
├── 06-typography-and-design-systems.md
├── 07-performance-and-accessibility.md
├── 08-architecture-and-best-practices.md
└── examples/
    ├── fundamentals/system-fonts.css
    ├── google-fonts/fonts.ts
    ├── google-fonts/GoogleFontExample.tsx
    ├── multiple-fonts/fonts.ts
    ├── multiple-fonts/MultiFontExample.tsx
    ├── typography/typography.css
    ├── typography/TypographyExample.tsx
    └── components/PaymentSummary.tsx
```

## Overview of practical examples

| Example | What it demonstrates | What it does not require |
| --- | --- | --- |
| `examples/fundamentals/system-fonts.css` | System font stacks and semantic roles. | External fonts or compilation. |
| `examples/google-fonts/fonts.ts` | One variable Google font definition. | A local font binary. It does require Google Fonts access if Next.js compiles it. |
| `examples/google-fonts/GoogleFontExample.tsx` | Applying `className` in a presentational component. | A Client Component. |
| `examples/multiple-fonts/fonts.ts` | A primary sans-serif font and a secondary monospaced font. | Combining this module with the single-font example. |
| `examples/multiple-fonts/MultiFontExample.tsx` | Consuming generated CSS variables. | Automatic font-family changes from `font.variable` alone. |
| `examples/typography/typography.css` | Design tokens that remain usable with system fallbacks. | A Tailwind configuration change. |
| `examples/typography/TypographyExample.tsx` | Hierarchy through semantic elements and token classes. | An existing layout edit. The stylesheet must be imported manually. |
| `examples/components/PaymentSummary.tsx` | Currency display, tabular figures, and labels. | Payment processing or a financial calculation engine. |

Local font integration is documented only in `05-local-fonts.md`. This collection does not create a TypeScript file that points `next/font/local` at a missing font binary.

## Independent responsibilities

Font optimization involves several responsibilities that can succeed or fail independently:

- **Selecting appropriate typefaces.** Brand, readability, and the kind of information.
- **Selecting font formats.** A web delivery format such as WOFF2 is not the same decision as the outline technology inside the file.
- **Selecting necessary weights and styles.** Every extra face can become another resource.
- **Managing language coverage.** A subset name is not a language, and a language may need characters the subset does not contain.
- **Delivering font resources.** The browser still requests the files it needs, whether they come from the application or from another host.
- **Configuring browser loading behavior.** `font-display`, preload, and usage determine what the visitor sees while a face loads.
- **Managing fallback fonts.** Text has to remain readable before the preferred face arrives.
- **Maintaining visual stability.** Metric differences can move text even when two families look similar.
- **Supporting accessible typography.** Size, spacing, contrast, zoom, and distinguishable characters.
- **Organizing typography within design systems.** Tokens keep products from inventing a new size scale in every component.

## Browser rendering

The browser parses HTML and CSS, matches a font family to a face, discovers a resource if that face is used, checks its cache, downloads and decodes the font when needed, shapes characters into glyphs, and then lays out and paints the text. Next.js can prepare the CSS and the files. It does not paint the text on the server.

## Core Web Vitals

A late font can delay a text-based Largest Contentful Paint candidate. A fallback substitution can move lines and contribute to Cumulative Layout Shift. A large font can compete with other critical resources. Interaction to Next Paint is a responsiveness metric. Font work can affect it indirectly, for example through main-thread decoding or layout, and font optimization does not guarantee a better INP.

The recommended thresholds remain **2.5 seconds or less** for LCP, **0.1 or less** for CLS, and **200 milliseconds or less** for INP, evaluated at the **75th percentile** of relevant visits. Fallback adjustment in `next/font` can reduce metric differences. It does not guarantee zero layout shift.

## Next.js rendering

A font loader call belongs at module scope so Next.js can analyze it during compilation. `next/font/google` normally acquires font resources during that compilation. `next/font/local` reads files that are already available to the project. The generated class can be applied in a Server Component. A Client Component boundary is not required merely to apply a font.

Build-time acquisition is different from runtime server rendering, and both are different from the browser download that happens when the page needs the face. A restricted network can compile application code and still fail while obtaining Google Fonts. That failure is an environment constraint, not a reason to disable TLS verification.

## Relationship with Writing CSS

Global CSS, CSS Modules, Sass, Tailwind CSS, and CSS-in-JS can all consume the custom properties that `next/font` generates. Sass variables are resolved when Sass compiles. CSS custom properties are resolved in the browser. A Sass file cannot read the runtime value of a Next.js font variable and turn it into a compile-time font file. Tailwind CSS v3 maps the variable in `theme.fontFamily`. Tailwind CSS v4 maps it with CSS-first theme configuration. Those integrations stay in the documentation. This collection does not change a Tailwind, PostCSS, or Sass configuration.

## Official documentation references

The following sources were consulted for this collection:

- Next.js font optimization: https://nextjs.org/docs/app/getting-started/fonts
- Next.js font module API: https://nextjs.org/docs/app/api-reference/components/font
- Next.js missing Google Fonts subsets: https://nextjs.org/docs/messages/google-fonts-missing-subsets
- MDN `@font-face` font-display: https://developer.mozilla.org/en-US/docs/Web/CSS/@font-face/font-display
- MDN preload: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/preload
- MDN CSS Font Loading API: https://developer.mozilla.org/en-US/docs/Web/API/CSS_Font_Loading_API
- W3C resize text: https://www.w3.org/WAI/WCAG22/Understanding/resize-text
- W3C text spacing: https://www.w3.org/WAI/WCAG22/Understanding/text-spacing
- W3C contrast minimum: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum
- W3C reflow: https://www.w3.org/WAI/WCAG22/Understanding/reflow
- Geist on Google Fonts: https://fonts.google.com/specimen/Geist

Additional pages listed in the lesson plan were used where their behavior is reflected in the Next.js font API that was retrieved, including CSS custom properties, variable fonts, and Tailwind integration examples published in that API page. Any behavior that could not be verified against a retrieved page is identified in the chapter that depends on it.

## Manual integration requirements

A study integration would typically:

1. Copy the relevant example into an existing Next.js application.
2. Import `typography.css` from an application entry point that is allowed to load that stylesheet, such as the root layout, rather than assuming every component may import global CSS.
3. Apply a font `className` or `variable` class on an ancestor that should expose the font.
4. Consume generated custom properties in CSS. Applying `font.variable` alone does not set `font-family`.
5. For Google Fonts, compile in an environment that can reach the font source used by Next.js.
6. For a corporate font, obtain a licensed file, place it where `next/font/local` can read it, and keep the loader example in application code. Do not point a standalone lesson file at a missing binary.

This collection does not perform that integration.

## Next.js version-specific considerations

`@next/font` was added in Next.js 13 and renamed to `next/font` in 13.2.0. Current examples use `next/font` only. The font API consulted for this collection documents `display: 'swap'` as the default, `preload: true` as the default, `adjustFontFallback: true` for Google Fonts, and `adjustFontFallback: 'Arial'` for local fonts. The same API documents Geist and Inter as variable fonts that can omit `weight`, and it documents `axes` as optional extra variation axes beyond the default weight axis.

The retrieved font documentation was current as of its stated update on 15 December 2026. It describes the font module used with the App Router. It does not prove that every option behaved identically in the original Next.js 16.0 release. A project pinned to an early 16.0.x release should confirm the font catalog and defaults for that exact release before copying an example.

## Illustrative local font assets

These files are **not created** and are **not downloaded**.

| Hypothetical file | Expected location relative to the loader module | Format and face | Licensing requirement |
| --- | --- | --- | --- |
| `CorporateSans-Regular.woff2` | `app/fonts/CorporateSans-Regular.woff2` | WOFF2, static, weight 400, normal style | Web embedding and self-hosting must be permitted. |
| `CorporateSans-Bold.woff2` | `app/fonts/CorporateSans-Bold.woff2` | WOFF2, static, weight 700, normal style | The same license must cover the bold face. |
| `CorporateSans-Italic.woff2` | `app/fonts/CorporateSans-Italic.woff2` | WOFF2, static, weight 400, italic style | Italic is a separate file unless the license and the font provide it inside a variable file. |
| `CorporateSans-Variable.woff2` | `app/fonts/CorporateSans-Variable.woff2` | WOFF2 variable font. A range such as 100–900 is only valid if the file's own metadata contains that axis. | Modification or subsetting, if used, must also be permitted. |

The filenames are hypothetical. A real file must match the weight, style, and axes declared in the loader.

## How to read the examples

- **Understand without external assets:** `system-fonts.css`, `typography.css`, and the presentational components can be read as source. The CSS files do not reference font binaries.
- **Require Next.js compilation:** `examples/google-fonts/fonts.ts` and `examples/multiple-fonts/fonts.ts`. Compilation can request Google Fonts resources. This collection does not compile them.
- **Require actual font files:** the `next/font/local` examples in `05-local-fonts.md`. They are Markdown only.
- **Require manual stylesheet integration:** `typography.css` must be imported by the application. `PaymentSummary.tsx` and `TypographyExample.tsx` use its class names and do not modify an existing layout.
