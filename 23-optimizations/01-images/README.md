# Image optimization

Image optimization is the practice of delivering the right image, at the right dimensions, in an appropriate format, at the right time, while reserving layout space and preserving accessibility. It is not a single component property, and it is not finished when an image is rendered through `next/image`.

This collection studies image delivery from conceptual, practical, performance, security, infrastructure, and architectural perspectives. It explains browser behavior and the responsibilities of each part of the delivery path. The technology reference is **Next.js 16**, **React 19**, TypeScript, the App Router, and modern browsers. The App Router demos in this repository use Next.js **16.3.x**. This collection is **educational**. It does not create a Next.js application, does not add image assets, and does not claim that any example was compiled, executed, or measured.

## Learning objectives

After working through this collection you should be able to:

- Explain why image dimensions, CSS dimensions, file size, and visual quality are different quantities.
- Describe how a browser discovers, selects, requests, decodes, and paints an image.
- Relate large hero images, missing dimensions, and decoding work to Largest Contentful Paint, Cumulative Layout Shift, and Interaction to Next Paint.
- Use `next/image` with an understanding of what it delegates to Next.js and what the browser still decides.
- Choose among public assets, static imports, remote images, and externally managed content.
- Write `sizes` values that match a documented layout, and distinguish resolution switching from art direction.
- Choose lazy loading, eager loading, fetch priority, or explicit preloading for a specific airline surface.
- Select formats and quality settings from content characteristics rather than from a universal format preference.
- Describe the default Image Optimization API, custom loaders, and the caches that store original assets and optimized variants.
- Configure remote and local image access with narrow allowlists, and explain the security boundary created by server-side image fetching.
- Decide when `next/image`, native `img`, or an external transformation service is appropriate.

## Prerequisites

You should already understand:

- React components, props, and the difference between Server Components and Client Components.
- Next.js App Router rendering, including server rendering and client hydration.
- CSS layout, including width, height, and responsive media queries.
- The earlier caching lessons: browser caching, and the distinction between data caches, route caches, and client navigation caches.
- Basic accessibility expectations for images and alternative text.

Image optimization builds on those topics. Rendering strategy, caching, and component boundaries all affect how an image reaches the browser.

## Recommended reading order

1. `01-image-optimization-fundamentals.md` — dimensions, bytes, decoding, the browser pipeline, and Core Web Vitals.
2. `02-next-image-component.md` — `next/image`, its props, and its relationship with native `img`.
3. `03-local-and-remote-images.md` — public assets, static imports, and remote sources.
4. `04-responsive-images.md` — `srcset`, `sizes`, candidate selection, and Next.js responsive generation.
5. `05-loading-strategies.md` — lazy loading, eager loading, fetch priority, preload, and placeholders.
6. `06-image-formats-and-quality.md` — formats, negotiation, and encoder quality.
7. `07-image-loaders-and-caching.md` — loaders, the optimization endpoint, and cache behavior.
8. `08-configuration-and-security.md` — image configuration, allowlists, and security defaults.
9. `09-architecture-and-best-practices.md` — ownership, accessibility, validation, and enterprise decisions.
10. `examples/` — read each TypeScript file beside the chapter that explains it.

## Collection structure

```text
23-optimizations/01-images/
├── README.md
├── 01-image-optimization-fundamentals.md
├── 02-next-image-component.md
├── 03-local-and-remote-images.md
├── 04-responsive-images.md
├── 05-loading-strategies.md
├── 06-image-formats-and-quality.md
├── 07-image-loaders-and-caching.md
├── 08-configuration-and-security.md
├── 09-architecture-and-best-practices.md
└── examples/
    ├── fundamentals/
    │   ├── NativeImage.tsx
    │   └── OptimizedImage.tsx
    ├── local-images/
    │   └── AirlineLogo.tsx
    ├── remote-images/
    │   └── DestinationCard.tsx
    ├── responsive-images/
    │   ├── ResponsiveImage.tsx
    │   └── DestinationGrid.tsx
    ├── loading-strategies/
    │   ├── HeroImage.tsx
    │   ├── LazyLoadedImage.tsx
    │   └── ImageWithPlaceholder.tsx
    ├── loaders/
    │   └── custom-image-loader.ts
    └── components/
        ├── AircraftCard.tsx
        └── DestinationGallery.tsx
```

## Overview of practical examples

| Example | Role |
| --- | --- |
| `examples/fundamentals/NativeImage.tsx` | Destination image using native `img`, with intrinsic dimensions and browser responsibilities explained. |
| `examples/fundamentals/OptimizedImage.tsx` | Comparable destination image using `next/image` and the default optimizer. |
| `examples/local-images/AirlineLogo.tsx` | Airline logo from a public path or `StaticImageData`, using `object-fit: contain`. |
| `examples/remote-images/DestinationCard.tsx` | Destination card with a remote URL, `fill`, aspect ratio, and `sizes`. |
| `examples/responsive-images/ResponsiveImage.tsx` | Reusable responsive image whose caller supplies `sizes`. |
| `examples/responsive-images/DestinationGrid.tsx` | One-, two-, and three-column destination grid with layout-matched `sizes`. |
| `examples/loading-strategies/HeroImage.tsx` | Landing-page hero using eager loading and high fetch priority. |
| `examples/loading-strategies/LazyLoadedImage.tsx` | Below-the-fold aircraft or destination image using native lazy loading. |
| `examples/loading-strategies/ImageWithPlaceholder.tsx` | Blur placeholder that requires a supplied `blurDataURL`. |
| `examples/loaders/custom-image-loader.ts` | Educational loader that builds URLs for a hypothetical CDN. |
| `examples/components/AircraftCard.tsx` | Presentational aircraft card with lazy loading and semantic markup. |
| `examples/components/DestinationGallery.tsx` | Server Component gallery using figures, captions, and lazy loading. |

These examples are educational reference implementations. Illustrative paths and hostnames are not assumed to exist, and remote URLs are not claimed to provide real image optimization services.

## Independent responsibilities

Image optimization involves several responsibilities that can succeed or fail independently:

- **Selecting appropriate source images.** A source should contain the subject and detail the layout needs, without carrying unused resolution.
- **Choosing image formats.** Photographs, logos, illustrations, and animations have different format requirements.
- **Generating appropriate image dimensions.** The delivered pixel width should match the rendered slot and the device pixel ratio, within the candidates the browser can choose.
- **Compressing image data.** Compression reduces transferred bytes, within the visual quality the content requires.
- **Selecting loading strategies.** Critical images and below-the-fold images should not compete in the same way.
- **Delivering image resources.** The browser, the application server, a CDN, or an image service may each own part of delivery.
- **Caching optimized variants.** Repeated requests should reuse a previously produced width, quality, and format when the cache policy allows it.
- **Reserving layout space.** Intrinsic dimensions or a sized container prevent surrounding content from shifting when the image arrives.
- **Maintaining accessibility.** Alternative text, captions, and information that remains understandable without the image are part of the delivery design.

Using `next/image` does not automatically guarantee optimal image performance. Appropriate component configuration, source image quality, infrastructure, and layout decisions remain important. A poorly sized source, an inaccurate `sizes` value, a missing container size, or an unsuitable loading strategy can still produce unnecessary downloads, layout shifts, or delayed rendering.

## Relationship with browser rendering

The browser discovers image URLs while parsing HTML, selects a candidate when responsive attributes are present, requests or reuses the resource, decodes the compressed bytes into pixels, and paints the result. CSS determines the rendered box. Device pixel ratio affects how many physical pixels that box needs.

`next/image` produces browser-compatible markup. The browser still selects candidates, schedules requests, decodes images, and applies CSS. Understanding that division of responsibility is the purpose of this collection.

## Relationship with Core Web Vitals

Images often influence loading and visual stability. A large hero image can become the Largest Contentful Paint candidate. Missing intrinsic dimensions can contribute to layout shift. Heavy decoding can occupy the main thread and indirectly affect responsiveness.

Core Web Vitals are field metrics evaluated at the 75th percentile of relevant page visits. Optimizing images can help a metric when images are the cause of the problem. It does not automatically improve every Core Web Vital.

## Relationship with previously studied Next.js concepts

Server Components can render `next/image` without a client boundary, because the component produces markup and does not require client state by itself. Function props such as `onLoad`, `onError`, and a per-component `loader` function cannot cross the Server Component serialization boundary, so those cases need a Client Component or a configuration-based loader.

Caching lessons still apply, with an important distinction: the image optimization cache is separate from React memoization, the Next.js Data Cache, the Full Route Cache, and the Client Router Cache. Revalidating a route should not be assumed to invalidate optimized image variants.

Static export, self-hosting, and managed hosting also change who stores optimized images and who performs transformation. Those deployment differences are part of image architecture.

## Official documentation references

The following official sources were used as the technical baseline for this collection:

- Next.js Image Optimization: https://nextjs.org/docs/app/getting-started/images
- Next.js Image component: https://nextjs.org/docs/app/api-reference/components/image
- Next.js 16 upgrade guide: https://nextjs.org/docs/app/guides/upgrading/version-16
- Next.js Server and Client Components: https://nextjs.org/docs/app/getting-started/server-and-client-components
- Next.js public folder: https://nextjs.org/docs/app/api-reference/file-conventions/public-folder
- Next.js static exports: https://nextjs.org/docs/app/guides/static-exports
- Next.js self-hosting: https://nextjs.org/docs/app/guides/self-hosting
- MDN `img`: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img
- MDN responsive images: https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Responsive_images
- MDN `picture`: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/picture
- MDN `fetchpriority`: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/fetchpriority
- MDN `object-fit`: https://developer.mozilla.org/en-US/docs/Web/CSS/object-fit
- MDN `aspect-ratio`: https://developer.mozilla.org/en-US/docs/Web/CSS/aspect-ratio
- MDN `Cache-Control`: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control
- web.dev Web Vitals: https://web.dev/articles/vitals
- web.dev LCP: https://web.dev/articles/lcp
- web.dev CLS: https://web.dev/articles/cls
- web.dev INP: https://web.dev/articles/inp
- web.dev Optimize LCP: https://web.dev/articles/optimize-lcp
- web.dev image performance: https://web.dev/learn/performance/image-performance
- React `preload`: https://react.dev/reference/react-dom/preload

## Manual integration requirements

The examples require optional manual integration into an existing Next.js application. That integration is documented, not performed.

A study integration would typically:

1. Copy the relevant example component into the application source.
2. Provide the image files described in the asset table, or replace illustrative paths with real assets of known dimensions.
3. Configure `images.remotePatterns` before rendering remote URLs through the default optimizer.
4. Keep quality values within `images.qualities`, which defaults to `[75]` in Next.js 16.
5. Add layout CSS if the integrating application does not use the self-contained styles included in the grid and gallery examples.
6. Integrate the custom loader only through a Client Component `loader` prop or a `loaderFile` configuration, as documented in the loader chapter.

Do not treat those steps as already completed in this repository.

## Version-specific considerations for Next.js 16

- The `priority` property is deprecated in Next.js 16. `preload` replaces its explicit preloading behavior. `loading="eager"` may be more appropriate when only lazy loading needs to be disabled.
- `next/legacy/image` is deprecated. Modern examples import `Image` from `next/image`.
- `images.qualities` defaults to `[75]`. A component quality outside the allowlist is coerced to the closest allowed value. A direct Image Optimization API request with a disallowed quality returns `400`.
- `images.minimumCacheTTL` defaults to `14400` seconds, which is four hours.
- The value `16` was removed from the default `images.imageSizes` array.
- Local image sources with query strings require `images.localPatterns.search` configuration.
- `images.dangerouslyAllowLocalIP` defaults to `false`.
- `images.maximumRedirects` defaults to `3`.
- `images.domains` is deprecated in favor of `remotePatterns`.
- `maximumResponseBody` is documented in the current Image API reference and is listed as added in Next.js `v16.1.2`. It should not be assumed to have existed in the original Next.js 16.0 release.
- `maximumDiskCacheSize` is documented in the current Image API reference. This collection does not claim that every Next.js 16 minor version exposes the same cache-size controls.

## Illustrative asset integration table

The following assets are **not created** by this collection. The paths, dimensions, and formats describe what a later manual integration would need to supply. The examples refer to these paths only as illustrative sources.

| Illustrative path or source | Recommended dimensions | Recommended format | Purpose |
| --- | --- | --- | --- |
| `/images/destinations/lisbon-card.jpg` | 800 × 500 | JPEG source, optimized variants generated later | Destination card used by the native and `next/image` comparison. |
| `/images/airlines/northstar-air.svg` | Vector artwork, displayed at 160 × 48 | SVG | Airline logo. Raster resizing is generally unnecessary. |
| `/images/airlines/northstar-air.png` | 320 × 96 | PNG with transparency | Raster fallback logo when SVG is not used. |
| `./northstar-air-logo.png` beside a future integrating module | 320 × 96 | PNG | Static import demonstration shown only in Markdown. The file must exist before that import is integrated. |
| `https://images.example.com/destinations/lisbon.jpg` | 1600 × 900 | JPEG or WebP | Illustrative remote destination image. `images.example.com` is a reserved example hostname and is not claimed to serve images. |
| `/images/destinations/lisbon.jpg` | 1200 × 800 | JPEG | Responsive destination image with intrinsic dimensions. |
| `/images/destinations/porto.jpg` | 1200 × 800 | JPEG | Destination grid and gallery image. |
| `/images/destinations/faro.jpg` | 1200 × 800 | JPEG | Destination grid and gallery image. |
| `/images/destinations/madeira.jpg` | 1200 × 800 | JPEG | Destination grid image. |
| `/images/landing/hero-coast.jpg` | 1920 × 1080 | JPEG | Landing-page hero image. |
| `/images/aircraft/narrow-body.jpg` | 1200 × 800 | JPEG | Below-the-fold aircraft image and aircraft card image. |
| `/images/cabins/business-cabin.jpg` | 1200 × 800 | JPEG | Cabin illustration used by the placeholder example. |
| `/images/promotions/winter-routes.jpg` | 1200 × 675 | JPEG | Promotional banner source for later integration. |

Remote URLs in the examples are illustrative. They identify the shape of a source, not an operational image service.
