# Local fonts

`next/font/local` reads font files that the project can already see and turns them into the same kind of generated CSS and self-hosted assets as the Google loader. Enterprise applications use it for a corporate typeface, for a build that must not download fonts, and for a file whose license and version the organization controls.

Every loader example in this chapter lives in Markdown. This collection does not add a TypeScript file that imports `next/font/local` against a file that is not in the repository.

## Three ways to hold a file

A font file in the `public` directory is served at a URL such as `/fonts/CorporateSans-Regular.woff2`. A handwritten `@font-face` rule can point at that URL. The browser requests exactly that path. The application writes preload, `font-display`, and metrics itself.

A font file consumed by `next/font/local` is an input to the compiler. The `src` path is a filesystem path relative to the module that calls the loader, not a browser-facing public URL. Next.js emits its own asset URLs and CSS. The original file does not have to be placed in `public`, although the docs allow a file to live there. Putting a file in `public` and also passing that public URL to `src` as if it were a URL is a path confusion. The loader wants a path from the source file, such as `./fonts/CorporateSans-Regular.woff2`.

These mechanisms are related because each can end with a browser download of a self-hosted font. They are distinct because only the loader participates in Next.js preload scope, fallback adjustment, and the `className` / `variable` return values.

## Where hypothetical files would live

```text
app/
    fonts.ts
    fonts/
        CorporateSans-Regular.woff2
        CorporateSans-Bold.woff2
```

`app/fonts.ts` would call the loader. `app/fonts/CorporateSans-Regular.woff2` would have to exist on disk before that call could be compiled. The filenames are hypothetical. They are not in this repository. The regular file would be a WOFF2 face whose internal weight is 400 and whose style is normal. The bold file would be weight 700 and normal style. A license for the regular face does not automatically cover the bold face.

The Next.js docs also show a file colocated beside a layout, with `src: './my-font.woff2'`, and a file reached with a relative path from the calling module. In every case the path is resolved from the file that contains the call.

## Static faces

```tsx
import localFont from "next/font/local";

const corporateSans = localFont({
  src: [
    {
      path: "./fonts/CorporateSans-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/CorporateSans-Bold.woff2",
      weight: "700",
      style: "normal",
    },
    {
      path: "./fonts/CorporateSans-Italic.woff2",
      weight: "400",
      style: "italic",
    },
  ],
  display: "swap",
  variable: "--font-corporate-sans",
});
```

Each object describes one file. `path` is relative to the module. `weight` and `style` must describe that file. Declaring a regular file as weight 700 makes the browser use the regular outlines when CSS asks for bold. Italic is a separate file in this example because a static italic is a separate face unless the family ships it another way.

This code is not part of the example sources. Compiling it here would fail because the files do not exist.

## Variable faces

```tsx
import localFont from "next/font/local";

const corporateSansVariable = localFont({
  src: "./fonts/CorporateSans-Variable.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-corporate-sans",
});
```

`weight: "100 900"` tells CSS that the file covers that range. The range has to match the font's own axis metadata. Many variable fonts do not include every integer from 100 to 900. Guessing the range does not add masters to the file. Inside a supported range, `font-weight` selects an intermediate value and the browser interpolates the outlines the axis defines. Outside the range, matching falls back to the nearest behavior the browser applies to an out-of-range weight. It does not extend the axis.

## Options that matter locally

`src` is required and is the local path or the array of paths. `weight` and `style` describe static files or a variable range. `display` is the same `font-display` vocabulary as the Google loader, defaulting to `swap`. `preload` defaults to `true` and applies to the font instance. A specialized corporate display face used on one campaign page should not be preloaded from the root layout.

`fallback` lists families to place after the corporate face. `adjustFontFallback` for local fonts accepts `'Arial'`, `'Times New Roman'`, or `false`, and defaults to `'Arial'`. Choose the metric source that is closer to the corporate design: a sans face is usually closer to Arial than to Times New Roman. `false` disables the adjustment. The adjustment reduces metric differences. It is not a measurement of the corporate file.

`variable` defines the custom property name. `declarations` adds `@font-face` descriptors. An ascent override copied from an unrelated family is not a correction. If a manual override is demonstrated, its numbers are illustrative:

```tsx
declarations: [{ prop: "ascent-override", value: "90%" }];
```

`90%` is not a measured value for Corporate Sans. Production overrides need the font's metrics, not a placeholder.

## Licensing

Before a file is committed or deployed, the team needs to know whether the license allows web embedding, self-hosting, redistribution of the file, modification or subsetting, and attribution or a license notice. Open-source licenses and commercial licenses answer those questions differently. An open license can still require attribution and can still forbid a particular kind of redistribution. A commercial license can allow web use on named domains and forbid committing the file to a public repository.

This chapter does not give a legal conclusion for any real family. It also does not treat a font that can be downloaded from a random page as a font that can be redistributed. The approved process is part of the asset, not a follow-up task.

## When local fonts are the better architecture

A corporate brand requirement is the usual reason to leave the Google catalog. A restricted build network is another: the file is already inside the source or the internal artifact store, so compilation does not depend on a public host. Reproducible pipelines, private enterprise applications, and products that may only ship approved third-party assets have the same shape. A product with specific language coverage may also need a licensed family that actually contains those scripts, rather than the nearest popular sans.

Owning the files adds operational work. Someone versions the files, records the license, replaces them when the brand updates, and keeps every application on the approved version. A new file name or a content hash lets caches drop the old face. A design system has to say which products may use the display face and which must stay on the text face. None of that is handled by the loader.

## Advantages and limitations

Local fonts remove the build-time dependency on Google and keep the brand file under the organization's control. The limitation is that the organization becomes the font vendor: missing files fail the build, wrong weight metadata fails silently in the design, and an unclear license is a release problem.

## Architectural implications

Keep corporate files next to the single font module that loads them, document the license beside that module in the application repository, and export one variable for the design system. Do not copy the same `localFont` call into each feature. Do not publish a lesson or a shared package that imports a path the consumer does not have.
