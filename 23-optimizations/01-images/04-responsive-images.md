# Responsive images

Responsive images let the browser choose an image resource that fits the layout and the display density. The browser makes that choice from markup hints. Next.js can generate those hints, but the layout still has to describe the slot the image will occupy.

## Why responsive images exist

A single image file cannot be ideal for every viewport and every display density. A photograph sized for a wide desktop card is larger than a phone needs. A photograph sized for a small card looks soft on a dense display if the layout later shows it larger.

Responsive images solve two related problems. Resolution switching serves the same image content at a more suitable pixel width. Art direction serves a different crop or composition when the layout changes.

## Viewport dimensions, CSS pixels, and physical pixels

The viewport is the visible page area. Layout uses CSS pixels. The display uses physical pixels. Device Pixel Ratio connects the two.

A destination grid can be one column on a narrow viewport and three columns on a wide viewport. The image slot width changes with that layout. The resource width needed for sharpness also changes with density.

## Responsive layouts

A responsive layout changes the image slot as the viewport changes. The image markup must describe that slot closely enough for candidate selection. CSS remains responsible for the actual layout. The image attributes describe the expected result of that layout.

## Resolution switching

Resolution switching keeps the same image content and offers several resource widths. The browser selects one candidate. The displayed subject stays the same. The number of pixels in the downloaded resource changes.

## Art direction

Art direction changes the image itself. A wide landing-page photograph may show a coastline and an aircraft. On a narrow screen, a tighter crop that keeps the aircraft visible may communicate the campaign better than a scaled-down wide image.

Art direction is a content decision. Resolution switching is a delivery decision. They can be combined, but they are not the same technique.

## The srcset attribute

`srcset` lists candidate resources and describes each candidate.

Width descriptors look like this:

```html
srcset="image-400.jpg 400w, image-800.jpg 800w"
```

Each candidate declares its intrinsic width. The browser uses those widths together with `sizes` and device pixel ratio to choose a resource.

Pixel density descriptors look like this:

```html
srcset="image.jpg 1x, image-2x.jpg 2x"
```

Each candidate declares the density it is intended for. This form is useful when the image is displayed at a fixed CSS size and only density changes. Width descriptors and density descriptors should not be mixed in the same `srcset`.

The first form lets the browser choose among widths for a layout that changes. The second form maps candidates to density for a known display size.

## The sizes attribute

`sizes` estimates the rendered image slot width. It does not set the CSS width of the image.

A `sizes` value is a list of media conditions and slot widths. The browser uses the first matching condition, then uses that slot width together with density to estimate the needed resource width.

If `sizes` is omitted, the default assumption is `100vw`. For an image that occupies only part of the viewport, that assumption can select a larger candidate than the layout needs.

Percentage values are not allowed in `sizes`. Lengths such as `px`, `vw`, and `calc()` expressions are used instead.

## The picture element

`picture` offers alternative sources. Each `source` can declare a media condition, a type, and its own `srcset`. The child `img` provides the fallback and the alternative text.

```html
<picture>
  <source media="(min-width: 64rem)" srcset="/images/landing/hero-coast.jpg" />
  <source media="(min-width: 48rem)" srcset="/images/landing/hero-coast-medium.jpg" />
  <img
    src="/images/landing/hero-coast-narrow.jpg"
    alt="Coastal route campaign showing an aircraft above the shoreline"
    width="800"
    height="1000"
  />
</picture>
```

These paths are illustrative. The `picture` element is the usual HTML mechanism for art direction. Resolution switching can stay on `img` with `srcset` and `sizes`.

## Media conditions and candidate selection

The browser evaluates media conditions, estimates the slot, considers density, and selects an available candidate. The selection algorithm belongs to the browser. It may consider more than the mathematical target, including available candidates and resource conditions.

The browser does not always choose an exact mathematical match. If the ideal width is 800 pixels and the available candidates are 750 and 828, the browser chooses among the candidates it has.

## Illustrative numerical example

The following values are a conceptual target, not a measurement.

```text
Viewport width: 1200 CSS pixels
Image slot width: 400 CSS pixels
Device Pixel Ratio: 2
Approximate target resource width: 800 pixels
```

The slot is 400 CSS pixels wide. At density 2, the display needs about 800 image pixels across that slot. The browser may select a candidate near 800 pixels, or a different available candidate, depending on its selection algorithm and resource conditions.

## Relationship between layout, sizes, candidates, and density

The actual CSS layout determines the slot the traveler sees. The declared `sizes` value tells the browser what that slot is expected to be. The generated `srcset` candidates are the resources available for selection. Device Pixel Ratio converts the CSS slot into an approximate pixel target. The browser then selects a candidate.

If `sizes` describes a wider slot than the layout uses, the browser may download a larger resource than necessary. If `sizes` describes a narrower slot, the selected resource may look soft. The declaration should follow the layout, including container width, padding, and gaps when those affect the slot.

## Next.js responsive images

### Automatic srcset generation

`next/image` generates `srcset` candidates and points them at optimized URLs when the default loader is active. The exact widths depend on configuration and component usage.

### Fixed-size images

An image with `width` and no `sizes` is treated as a fixed-size image. Next.js generates a limited `srcset`, such as density candidates derived from the declared width. This fits a logo or icon that keeps the same CSS size.

### Responsive images

An image with `sizes`, or a `fill` image, is treated as responsive. Next.js generates a fuller set of width candidates so the browser can choose for the current layout and density.

### The sizes prop

The `sizes` prop becomes the HTML `sizes` attribute. It should describe the rendered slot.

For a `fill` image without an accurate `sizes` value, Next.js generates candidates from `deviceSizes` as if the image spans the full viewport. That is appropriate for a full-width hero and wasteful for a card in a multi-column grid.

### The fill prop

`fill` makes the image occupy its parent. Because the rendered width comes from layout, `sizes` is especially important. The parent must be positioned and sized.

### sizes and generated candidates

Without `sizes`, an image with `width` gets a limited candidate set. With `sizes`, Next.js generates width candidates suitable for responsive layouts. The browser still selects among those candidates.

### deviceSizes and imageSizes

`deviceSizes` is the list of device-width breakpoints used when generating larger candidates. The documented default is `[640, 750, 828, 1080, 1200, 1920, 2048, 3840]`.

`imageSizes` is the list of smaller widths concatenated with device sizes when generating a full `srcset`. The documented Next.js 16 default is `[32, 48, 64, 96, 128, 256, 384]`. The value `16` was removed from that default in Next.js 16.

`imageSizes` is used for images that provide `sizes`, which indicates that the image may be smaller than the full screen. Those values should be smaller than the smallest `deviceSizes` entry.

## Consequences of incorrect sizes values

Omitting an accurate `sizes` value for a multi-column responsive grid can cause unnecessary image downloads. The browser may assume a viewport-wide slot and select a candidate sized for the whole viewport rather than for one card.

An oversized `sizes` value has the same effect. An undersized value can select a candidate that is too small for the rendered card, especially on a dense display.

`sizes` is not a replacement for CSS layout. Changing `sizes` does not change the displayed width. It changes the browser's estimate of that width.

## Responsive destination grid

`examples/responsive-images/DestinationGrid.tsx` uses this layout:

- One column on small screens, below `48rem`.
- Two columns from `48rem` until `64rem`.
- Three columns from `64rem` upward.
- A maximum content width of `72rem`.
- Horizontal padding of `1rem` on small screens and `1.5rem` from `48rem`.
- A gap of `1rem` between columns.
- A consistent `3 / 2` aspect ratio for each image container.

The `sizes` value is:

```text
(max-width: 47.99rem) calc(100vw - 2rem), (max-width: 63.99rem) calc((min(100vw, 72rem) - 3rem - 1rem) / 2), calc((min(100vw, 72rem) - 3rem - 2rem) / 3)
```

Below `48rem`, one column fills the grid content box. The viewport minus `2rem` accounts for `1rem` padding on each side.

From `48rem` to `63.99rem`, two columns share the content box. The content width is `min(100vw, 72rem)`. Horizontal padding is `3rem` in total. One gap of `1rem` separates the columns. Dividing the remaining width by 2 estimates one card.

From `64rem`, three columns share the content box. Horizontal padding remains `3rem`. Two gaps of `1rem` separate the columns. Dividing the remaining width by 3 estimates one card.

These values are approximate. They ignore scrollbar width, borders, and subpixel rounding. They are still closer to the documented layout than a viewport-wide default.

The grid uses CSS media queries and native browser image selection. JavaScript viewport listeners are unnecessary for this layout. CSS can change columns without client state, and the browser can select candidates from `sizes` without waiting for hydration.

## Responsive images using width and height

`examples/responsive-images/ResponsiveImage.tsx` declares intrinsic width and height, sets CSS width to `100%`, and keeps height automatic so the aspect ratio is preserved. The caller supplies `sizes` because a reusable image cannot know every layout that will contain it.

```tsx
<Image
  src="/images/destinations/lisbon.jpg"
  alt="Lisbon waterfront at dusk"
  width={1200}
  height={800}
  sizes="(max-width: 48rem) 100vw, 28rem"
  style={{ width: "100%", height: "auto" }}
/>
```

The path is illustrative. The `sizes` value is appropriate only for a layout where the image is full width on small screens and about `28rem` otherwise.

## Responsive images using fill

A filled image needs a positioned parent with a reserved size:

```tsx
<div style={{ position: "relative", width: "100%", aspectRatio: "3 / 2" }}>
  <Image
    src="/images/destinations/porto.jpg"
    alt="Porto hillside buildings above the river"
    fill
    sizes="(max-width: 47.99rem) calc(100vw - 2rem), 24rem"
    style={{ objectFit: "cover" }}
  />
</div>
```

`object-fit: cover` fills the card and may crop the photograph. `object-fit: contain` preserves the whole image and is preferable when cropping would remove important content, such as an airline logo.

## Responsive aspect-ratio containers

An aspect-ratio container reserves height before the image loads. The ratio should match the intended crop. A destination card can use `3 / 2`. A promotional banner can use `16 / 9`. The container, not the unloaded image, provides the stable box.

## Resolution switching and art direction

Resolution switching can use one source and several widths. Art direction may require different source images at different breakpoints, because the crop or composition changes.

`getImageProps` returns the props that would be passed to the underlying image element. It is useful when those props must be applied to a custom element, a `picture` structure, or a CSS background.

`getImageProps` cannot be used with the `placeholder` prop, because the placeholder would never be removed. It also avoids the component's own loading behavior, so the caller becomes responsible for rendering the returned attributes correctly.

A conceptual art-direction example:

```tsx
import { getImageProps } from "next/image";

export function CampaignPicture() {
  const common = {
    alt: "Coastal route campaign showing an aircraft above the shoreline",
    sizes: "100vw",
  };

  const {
    props: { srcSet: desktop },
  } = getImageProps({
    ...common,
    width: 1920,
    height: 1080,
    src: "/images/landing/hero-coast.jpg",
  });

  const {
    props: { srcSet: mobile, ...rest },
  } = getImageProps({
    ...common,
    width: 800,
    height: 1000,
    src: "/images/landing/hero-coast-narrow.jpg",
  });

  return (
    <picture>
      <source media="(min-width: 48rem)" srcSet={desktop} />
      <img {...rest} srcSet={mobile} style={{ width: "100%", height: "auto" }} />
    </picture>
  );
}
```

The source paths are illustrative. The desktop source is used from `48rem`. The narrow source is the fallback image. This example is documentation only. No extra source file is created for art direction.

Quality values other than 75 would require those values to be present in `images.qualities`. The example omits custom quality so it remains compatible with the Next.js 16 default allowlist.

## Advantages and limitations

Responsive images reduce unnecessary downloads when the declared slot matches the layout. They also let dense displays request sharper candidates.

The limitation is accuracy. Incorrect `sizes`, missing container dimensions, and art direction implemented as a late JavaScript swap can all defeat the mechanism. The browser also retains discretion in candidate selection.

## Architectural implications

Define the layout first, then write `sizes` from that layout. Give reusable image components a `sizes` input. Use `picture` or `getImageProps` when the composition itself must change. Keep selection in the browser rather than in viewport listeners.

The next chapter explains when those candidates should be requested.
