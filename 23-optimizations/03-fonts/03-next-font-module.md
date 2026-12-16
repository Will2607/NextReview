# The Next.js font module

`next/font` is the Next.js module that prepares web fonts during compilation and exposes them to React as classes, style objects, and optional CSS variables. Next.js provides it because a hand-written stylesheet link to a font host is easy to get wrong: the browser talks to another origin, the page discovers the font late, and fallback metrics are left to chance. The module moves font CSS and font files into the application's own assets and can preload the faces that the layout or page actually uses.

`@next/font` was the earlier package, added in Next.js 13.0.0. It was renamed to `next/font` in 13.2.0, and installation is no longer required. Practical examples in this collection import `next/font` only. `next/font` ships with Next.js. It is not an extra dependency.

The module does not paint text. It does not guarantee that a chosen family covers every language in the product, and it does not guarantee zero layout shift.

## Google and local loaders

`next/font/google` loads a font from the Google Fonts catalog that Next.js knows. The call normally obtains the required resources during compilation. `next/font/local` reads font files that are already available to the project. The path is relative to the module that calls the loader.

Both approaches can produce self-hosted application assets. After the build, the browser requests those assets from the application's delivery path. It does not request the Google Fonts CSS API for a font that `next/font/google` has already processed. Compilation itself may still contact the font source. That is a build-time request, not a visitor request.

`next/font` is different from the alternatives:

- A Google Fonts stylesheet link lets the visitor's browser request Google.
- An `@import` of an external font provider does the same kind of runtime fetch from CSS.
- A custom `@font-face` rule is valid and sometimes necessary, but the application then owns preload tags, file URLs, and fallback metrics by hand.
- Loading fonts with the CSS Font Loading API is a browser script. It is a runtime behavior, not a build-time asset pipeline.

## Self-hosting

```text
Font configuration
    |
    v
Next.js build-time font processing
    |
    v
Font files and generated CSS
    |
    v
Application static assets
    |
    v
Browser requests required font resources
    |
    v
Browser font matching and rendering
```

1. **Font configuration.** A module calls `Inter({ subsets: ['latin'] })` or `localFont({ src: './my-font.woff2' })` with static options.
2. **Build-time processing.** Next.js reads that call, obtains or reads the font data, and prepares the faces it will emit.
3. **Font files and generated CSS.** The build produces font assets and `@font-face` rules, including the family name, weights, display strategy, and fallback adjustments it is configured to emit.
4. **Application static assets.** Those files are part of the application's asset output. The public URL and the cache host depend on deployment configuration. A self-hosted file can still be served from a CDN in front of the application.
5. **Browser requests.** The browser downloads a face when matching and usage require it, or earlier when a preload is present. Self-hosting does not eliminate font network requests. It changes the host from the external font provider to the application's asset infrastructure.
6. **Browser matching and rendering.** The browser selects the face, shapes text, and paints it. Next.js does not perform that rendering on the server. Server rendering can include the class names and the CSS. The glyphs are drawn in the browser.

Compile-time acquisition, runtime server rendering, browser downloading, and browser text rendering are four different stages. A successful server render does not mean the font file has reached the browser. A successful browser download does not mean the server drew the text.

## Configuration options

The option names below are the ones documented in the Next.js font module API. They are not interchangeable across loaders.

| Option | Google | Local | Type | Role |
| --- | --- | --- | --- | --- |
| `src` | No | Yes, required | String or array of `{ path, weight?, style? }` | File path relative to the calling module. |
| `weight` | Yes | Yes | String or array | A weight, a list of weights, or a variable range. Required when the font is not variable. |
| `style` | Yes | Yes | String or array | Face style. Google values in the docs are `normal` and `italic`. Local fonts can describe other CSS font styles. Default documented as `normal`. |
| `subsets` | Yes | No | Array of strings | Subsets to preload when preload is enabled. |
| `axes` | Yes | No | Array of strings | Extra variable axes beyond the default weight axis. |
| `display` | Yes | Yes | String | `font-display` value. Default `swap`. |
| `preload` | Yes | Yes | Boolean | Whether Next.js emits a preload. Default `true`. |
| `fallback` | Yes | Yes | Array of strings | Fallback family names. No default list is documented. |
| `adjustFontFallback` | Yes | Yes | Boolean, or a specific string for local fonts | Automatic fallback metric adjustment. |
| `variable` | Yes | Yes | String | CSS custom property name defined by `font.variable`. |
| `declarations` | No | Yes | Array of `{ prop, value }` | Extra `@font-face` descriptors. |

`weight: '400'` selects one static weight. `weight: ['400', '700']` selects several static weights for a non-variable Google font. `weight: '100 900'` expresses a variable range and is valid only when the font actually contains that range. For a variable Google font, the docs say weight can be omitted because the variable font supplies the axis. The default variable weight behavior is part of that font's loader, not a promise that every family is variable.

`subsets` and `axes` exist only on `next/font/google`. Passing them to `next/font/local` is not a documented option. `declarations` exists only on `next/font/local`.

`adjustFontFallback` is a boolean for Google Fonts. `true` is the default and asks Next.js to create an adjusted fallback to reduce layout shift. `false` turns that adjustment off. For local fonts the documented values are `'Arial'`, `'Times New Roman'`, or `false`. The default is `'Arial'`. The two loaders do not accept the same value set. A boolean `true` is the Google form. A metric source such as `'Arial'` is the local form.

`display` defaults to `swap` for both loaders. That keeps text visible and allows a later swap, with the layout behavior described in the browser chapter. `preload` defaults to `true`. When preload is true, a Google font call that does not specify `subsets` produces the documented missing-subset warning. Setting `preload: false` is the documented alternative when a subset should not be preloaded, as in the Japanese example in the Next.js error page.

`fallback` adds family names after the generated face. It does not download those families. `variable` must be a custom property name, such as `'--font-inter'`. Applying the variable class defines the property. It does not by itself set `font-family`.

`declarations` appends descriptors to the generated `@font-face` rule. The docs show `ascent-override` as one possible descriptor and warn that setting `font-family` replaces the generated name, so the value should stay consistent with the exported font if `className` and the variable are expected to refer to the same family. Metric numbers that are not taken from the real font should be treated as illustrative.

Common mistakes are requesting a weight the family does not have, forgetting `subsets` while leaving preload on, assuming `axes` includes every axis automatically, and copying a Google boolean into a local loader.

## Return values

`font.className` is a read-only class that applies the generated font styling to an element. Putting it on `<html>` or on a section sets that subtree's font, subject to normal CSS cascade.

`font.style` is a read-only style object. The docs say it includes `style.fontFamily`, so it can be passed to a `style` prop when a class is inconvenient. It is still generated font information, not a request to download an extra family.

`font.variable` is the class that defines the CSS custom property configured with `variable`. Several variable classes can sit on the same ancestor. Each defines a different property. Descendants opt in by reading the property they need:

```css
.checkout {
  font-family: var(--font-application-sans), sans-serif;
}

.reference {
  font-family: var(--font-application-mono), ui-monospace, monospace;
}
```

The ancestor carries both classes. The elements choose a family. Inheritance then carries the chosen `font-family` downward until another rule replaces it. The custom properties themselves inherit too, which is why a nested client component can use the variable without calling the font loader again.

## App Router placement

A font used in the root layout can be preloaded for all routes, because the root layout wraps them. A font used in a nested layout can be preloaded for the routes wrapped by that layout. A font used in one page can be preloaded for that route. The Next.js documentation describes this scope in terms of where the font function's result is used, and it still depends on `preload` being enabled. A font with `preload: false` is not given that automatic preload.

Root typography is the default reading face of the product. Route-specific typography is a face that only one area needs, such as a marketing display face or a monospace face for an administration log. Applying the log face on the root layout would preload it for the checkout flow as well. Secondary fonts should not be global without a reason that survives that cost.

A shared `fonts.ts` module calls each loader once and exports the result. Pages import the export. The following pattern is illustrative. It is not an application file in this repository.

```tsx
import { applicationSans } from "../shared/typography/fonts";

export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className={applicationSans.className}>{children}</div>;
}
```

The import path is an example of manual integration. This collection does not create `app/layout.tsx`.

## Server and Client Components

Calling `next/font` does not require `"use client"`. The loader runs at build time. The generated class is a string a Server Component can render. A Client Component can render the same string. Adding a client boundary only to apply a font sends a component to the client for no browser API.

Font configuration, CSS on the rendered element, and browser font loading remain separate. The first is Next.js compilation. The second is the class or style in the HTML. The third is the browser requesting and decoding the face.

## Static compilation

Loader calls need to be statically analyzable. The documented practice is a module-level call with literal options and an imported font function:

```tsx
import { Geist } from "next/font/google";

export const applicationSans = Geist({
  subsets: ["latin"],
});
```

A runtime value should not choose the loader, and the call should not be hidden inside a function that Next.js cannot follow. Each call is documented as hosting that font as one instance in the application. The guide therefore says to load a shared font in one module and import the object. That is the behavior this collection follows.

The documentation does not say that every internally repeated call always emits a duplicate physical file. It says each call hosts an instance and that shared definitions are how you avoid repeating that work. This lesson does not claim a stronger deduplication guarantee than the documentation states.

## Advantages and limitations

`next/font` gives the application one place to express family, weight, display, preload, and fallback adjustment, and it keeps the visitor from depending on a Google stylesheet. It still downloads font bytes to the browser, it still needs a reachable font source at build time for Google fonts, and it still cannot invent glyphs the family does not contain.

## Architectural implications

Treat font modules as shared infrastructure, like a small public API. Route layouts decide scope. Feature teams should not each call the loader for the same family. The next chapter applies that rule to Google Fonts, including the build-time network requirement that local files do not have.
