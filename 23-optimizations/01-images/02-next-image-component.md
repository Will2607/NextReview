# The Next.js Image component

The Next.js Image component is a React component that renders browser image markup and, when the default loader is used, connects that markup to the built-in image optimization service. It is a delivery helper. It does not replace the browser's image behavior, and it does not make every image automatically optimal.

## What next/image is

`next/image` exports the `Image` component. Application code imports it from `next/image` and renders it with a source, alternative text, and the sizing information the chosen mode requires.

```tsx
import Image from "next/image";

export function DestinationPreview() {
  return (
    <Image
      src="/images/destinations/lisbon-card.jpg"
      alt="Lisbon waterfront at dusk"
      width={800}
      height={500}
    />
  );
}
```

The path `/images/destinations/lisbon-card.jpg` is illustrative. The file is not created by this collection.

## Why Next.js provides an image component

Next.js provides the component because image delivery has repeated requirements: responsive candidates, modern formats, lazy loading, reserved aspect ratio, and a way to resize images on demand. The component centralizes those requirements so application code does not have to construct every `srcset` by hand.

The component also connects local and configured remote sources to the Image Optimization API when the default loader is active. That service can produce a variant for a requested width and quality, and can negotiate an output format.

## Relationship with the native HTML img element

`next/image` ultimately produces browser-compatible image markup. The browser still sees an image element, with attributes such as `src`, `srcset`, `sizes`, `width`, `height`, `alt`, and loading hints.

Native HTML `img` can also support responsive images, lazy loading, explicit dimensions, and fetch priority when configured manually. Those capabilities belong to HTML and the browser. Next.js automates and constrains them. It does not own them exclusively.

A native image can declare `srcset` and `sizes`, set `loading="lazy"`, provide `width` and `height`, and set `fetchpriority`. The Next.js component is useful when the application wants that markup generated consistently and, by default, served through the optimization pipeline.

## Automatic responsive image candidate generation

When an image is responsive, Next.js generates candidate URLs for several widths and places them in `srcset`. The browser then selects a candidate.

The generated widths depend on component usage and image configuration. Images with `sizes` receive a broader set of width candidates. Fixed-size images without `sizes` receive a more limited set, typically density-oriented candidates derived from the declared width.

Automatic generation is useful only when the declared sizing matches the layout. If `sizes` is missing for a responsive image, the browser may assume a viewport-wide slot and download a larger candidate than the layout needs.

## Image optimization

With the default loader, candidate URLs point at the Image Optimization API rather than directly at the original file. The optimizer can resize the source, apply the requested quality, and choose an output format.

Optimization is a server responsibility. The React component generates the URLs. The optimization endpoint performs or reuses the transformation. These are related parts of one feature, and they are not the same responsibility.

## Lazy loading

By default, `next/image` uses native lazy loading. The browser defers loading until the image approaches the viewport, according to its own heuristics.

Lazy loading is appropriate for images that are not needed for the initial view. It is the wrong default for an image that must appear immediately, which is why loading behavior can be changed explicitly.

## Layout stability

The component uses intrinsic dimensions, or a filled container with reserved size, so the browser can allocate space before the image arrives. That reservation supports visual stability.

Stability still depends on correct usage. A `fill` image inside a parent with no height has no reliable box. A responsive image whose CSS sets width without preserving height can also disturb layout if the aspect ratio is lost.

## Image format negotiation

The optimizer inspects the request `Accept` header and chooses among configured formats. The default configured format list is WebP. If no configured format matches, or if the source is animated, the original format is used.

Format negotiation is an optimization-service behavior. A native `img` that points at a static file receives that file's format unless the application or a CDN provides alternatives.

## The default image loader

The default loader generates URLs for the built-in optimizer. A representative URL looks like this:

```text
/_next/image?url=%2Fimages%2Fdestination.jpg&w=828&q=75
```

The loader's job is URL generation. The browser requests the generated URL. The optimization service responds with an image.

## The built-in Image Optimization API

The Image Optimization API receives the source identity, requested width, and quality, then returns an optimized variant or a cached copy of one. It can fetch local sources and remote sources that match the configured allowlist.

The API is available when a Next.js server handles the request. A static export does not include the default loader's on-demand optimization. That limitation is discussed with loaders and deployment.

## Image props

### src

`src` identifies the image. It can be a local path string, an absolute remote URL, or a static import.

A local path such as `/images/destinations/lisbon-card.jpg` refers to a public URL. A remote URL must be allowed by configuration when the default optimizer fetches it. A static import supplies metadata from the imported file.

A common mistake is treating `src` as the final browser URL in every case. With the default loader, the rendered markup usually points at generated optimization URLs derived from `src`.

### alt

`alt` is required. It describes the image for people who cannot see it, and it is the fallback text if the image does not load.

Meaningful images need alternative text that communicates their purpose. Decorative images should use an empty `alt` so assistive technology can skip them. Alternative text should not repeat a caption that already provides the same information.

A common mistake is using a filename, or repeating nearby visible text, as the alternative.

### width and height

`width` and `height` represent the intrinsic image size in pixels. They are used to infer aspect ratio and reserve space. They do not determine the rendered size, which CSS controls.

Both values are required unless the image is statically imported or uses `fill`.

A common mistake is treating `width` and `height` as the final display size, then omitting the CSS that the layout actually needs. Another mistake is providing dimensions that do not match the source aspect ratio, which reserves the wrong shape.

### fill

`fill` makes the image expand to the size of its parent. Width and height are omitted in this mode.

The parent must be positioned with `position: relative`, `position: absolute`, or `position: fixed`, and it must have a size. The image is positioned absolutely by default. Without `object-fit`, the image stretches to the container. `object-fit: cover` fills and may crop. `object-fit: contain` shows the whole image.

A common mistake is using `fill` without giving the parent a height or an aspect ratio. The image then has no stable box to fill.

### sizes

`sizes` describes the image slot width at different viewport conditions. The browser uses it to choose among `srcset` candidates.

Use `sizes` when the image uses `fill`, or when CSS makes the image responsive. If `sizes` is omitted, the browser assumes the image is as wide as the viewport, which can cause unnecessarily large downloads.

A common mistake is copying a `sizes` value from another layout. The value must describe the actual slot.

### quality

`quality` is an integer from 1 to 100 that influences encoder quality for the optimized image. The default quality is 75.

In Next.js 16, `images.qualities` defaults to `[75]`. A component value outside the allowlist is coerced to the closest allowed value. A higher quality is not useful when the source is already low quality, because it can increase file size without restoring lost detail.

A common mistake is requesting a custom quality such as 80 without adding that value to the allowlist, then assuming the requested number was used unchanged.

### preload

`preload` inserts a preload link so the browser can discover the image earlier. The default is `false`.

Use it for a known LCP image when earlier discovery is justified. Do not use it when several images could be the LCP element depending on the viewport. Do not combine it indiscriminately with `loading` or `fetchPriority`.

`preload` does not set fetch priority by itself. If `fetchPriority` is also set, Next.js forwards that value to the image and the preload hint.

A common mistake is preloading every above-the-fold image. Preload is an earlier-discovery tool, not a general loading mode.

### loading

`loading` controls when the image starts loading. `lazy` defers loading until the image approaches the viewport. `eager` loads the image immediately. The default is `lazy`.

Use `eager` when lazy loading should be disabled, such as for an image that is visible immediately. Use `lazy` for images that can wait.

A common mistake is lazy loading the primary hero image, which delays a likely LCP resource. Another mistake is eagerly loading every gallery image.

### fetchPriority

`fetchPriority` is a browser scheduling hint. `high` asks the browser to prioritize the request relative to other resources. It does not independently disable lazy loading.

Use `fetchPriority="high"` with `loading="eager"` when an above-the-fold image should also be prioritized. Use it sparingly. Giving every image high priority removes the distinction the hint is meant to provide.

A common mistake is setting high fetch priority on a lazy image and expecting that to make the image load immediately.

### placeholder

`placeholder` controls what appears while the image loads. `empty` shows no placeholder and is the default. `blur` shows a blurred placeholder and requires `blurDataURL`. A data URL can also be supplied as the placeholder value.

Placeholders improve perceived loading. They do not reduce the final image transfer size.

A common mistake is using `placeholder="blur"` with a string source and no `blurDataURL`.

### blurDataURL

`blurDataURL` is a data URL used as the blur placeholder. Static imports of supported raster formats can receive it automatically, unless the image is animated. Remote and dynamic string sources must provide it manually when blur is requested.

The placeholder is enlarged and blurred, so a very small image is recommended. A large data URL increases the HTML or JavaScript payload.

### loader

`loader` is a custom function that receives `src`, `width`, and `quality`, and returns a URL string.

A function prop cannot be passed from a Server Component to the Image component across the serialization boundary. The official documentation shows a custom loader used from a Client Component. A global `loaderFile` can configure loaders without passing a function prop.

A common mistake is expecting a custom loader to inherit every security check of the default optimizer. The loader generates URLs. The receiving service performs transformation.

### unoptimized

`unoptimized` serves the source as-is, without changing quality, size, or format through the optimization API.

It is appropriate for images that do not benefit from optimization, such as very small images, SVG, or animated GIF. Sources ending in `.svg` are served unoptimized automatically.

A common mistake is using `unoptimized` as a general fix for private or authenticated images. It changes delivery. It does not create an authorization model.

### className

`className` applies a class to the underlying image element. It is the usual way to attach stylesheet rules, including CSS Modules or global classes.

A common mistake is styling the image only through a parent selector that does not reach the rendered element, or expecting `className` to size a `fill` parent. The parent container still needs its own layout rules.

### style

`style` passes CSS to the underlying image element. It is useful for `objectFit`, and for responsive width when height remains automatic.

If `style` sets a custom width, also set `height: "auto"` so the aspect ratio is preserved.

### decoding

`decoding` hints how the browser should decode the image. `async` allows other content to render before decoding completes and is the default. `sync` asks for decoding together with other content updates. `auto` leaves the choice to the browser.

Decoding hints do not change the image bytes. They influence presentation timing.

### onLoad

`onLoad` runs after the image has loaded and the placeholder has been removed. The callback receives the load event.

Because it is a function, it requires a Client Component boundary. Do not add that boundary to a presentational image that does not need the callback.

### onError

`onError` runs if the image fails to load. It also requires a Client Component boundary because it is a function prop.

Error handling is different from a placeholder. A placeholder covers the loading interval. A fallback covers failure.

## Intrinsic dimensions and rendered dimensions

Intrinsic dimensions describe the source image. Rendered dimensions describe the CSS box.

An image can declare `width={800}` and `height={500}`, then render at `width: 100%` of a card. The declared values preserve the 800:500 ratio. The card determines the displayed width. The browser computes the displayed height from that ratio when height is automatic.

## When width and height can be omitted

Width and height can be omitted when the image is statically imported and the import provides metadata, or when the image uses `fill`.

A static import is available only when the image file exists and the bundler can read it. A string path to a public file does not provide that metadata, so width and height, or `fill`, are still required.

## Fill positioning and parent size

A filled image is positioned against its containing element. The parent needs `position: relative` in the usual case, and it needs a size.

```tsx
<div
  style={{
    position: "relative",
    width: "100%",
    aspectRatio: "16 / 9",
  }}
>
  <Image
    src="/images/destinations/lisbon-card.jpg"
    alt="Lisbon waterfront at dusk"
    fill
    sizes="(max-width: 48rem) 100vw, 28rem"
    style={{ objectFit: "cover" }}
  />
</div>
```

`aspect-ratio` gives the parent a height derived from its width. `object-fit: cover` fills that box and may crop the photograph. `object-fit: contain` is more appropriate for a logo, where cropping would remove part of the mark.

The parent requires an appropriate size because the absolutely positioned image takes its dimensions from that parent. An unsized parent produces an unstable or empty image box.

## Server Components and Client Components

Importing and rendering `next/image` does not inherently require the `"use client"` directive. A Server Component can render the image and send the resulting markup as part of the server output.

Function-valued callbacks such as `onLoad` and `onError` require an appropriate Client Component boundary, because functions cannot be serialized as props from a Server Component.

A custom `loader` function has the same constraint when passed as a prop. The loader must be available where the Image component can call it. A `loaderFile` configuration avoids passing that function through the Server Component boundary.

## Component behavior and the optimization service

The Image component decides markup, candidate URLs, and loading attributes. The optimization service decides how a requested variant is produced, cached, and returned.

Disabling optimization with `unoptimized` keeps the component and serves the source directly. Using a custom loader keeps the component and sends requests to another URL scheme. Understanding the component therefore requires understanding which loader is active.

## Next.js 16 version requirements

Starting with Next.js 16, the `priority` property is deprecated. Use `preload` to preserve explicit preloading behavior, or `loading="eager"` if the only requirement is to disable lazy loading.

`next/legacy/image` is deprecated. Modern examples should import `Image` from `next/image`.

Older APIs such as `layout`, `objectFit` as a component prop, and `onLoadingComplete` belong to historical usage. They are mentioned only so that older code can be recognized during migration. The practical source files in this collection do not use deprecated APIs.

## Equivalent examples

The native and optimized examples use the same illustrative source, the same intrinsic dimensions, and comparable presentation.

Native HTML:

```tsx
<img
  src="/images/destinations/lisbon-card.jpg"
  alt="Lisbon waterfront at dusk, with terracotta roofs above the river"
  width={800}
  height={500}
  loading="lazy"
  decoding="async"
  style={{ width: "100%", height: "auto" }}
/>
```

Next.js Image:

```tsx
<Image
  src="/images/destinations/lisbon-card.jpg"
  alt="Lisbon waterfront at dusk, with terracotta roofs above the river"
  width={800}
  height={500}
  sizes="(max-width: 48rem) 100vw, 28rem"
  style={{ width: "100%", height: "auto" }}
/>
```

The native example declares dimensions, lazy loading, and responsive CSS. It does not receive automatic Next.js transformation. The Image example delegates candidate generation and default optimization to Next.js, while the browser still selects and paints the result.

`examples/fundamentals/NativeImage.tsx` and `examples/fundamentals/OptimizedImage.tsx` implement this comparison. If a Next.js ESLint configuration warns about native `img` usage, that warning is expected for the educational comparison. This collection does not change ESLint configuration.

## Advantages and limitations

`next/image` reduces the amount of responsive markup an application must write, and it connects images to optimization, lazy loading, and layout reservation.

The limitations are configuration and judgment. Remote sources need allowlists. `sizes` must match the layout. Loading strategy must match the image's role. The default optimizer depends on server capability and cache behavior.

## Architectural implications

Use the component as the default image primitive when the application can support its loader and configuration. Keep presentational images in Server Components unless a function prop is required. Treat width, height, `fill`, and `sizes` as layout contracts, not as decorative attributes.

The next chapter explains where image sources come from and how local and remote sources differ.
