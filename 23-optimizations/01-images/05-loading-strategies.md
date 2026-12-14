# Image loading strategies

Loading strategy decides when an image is requested and how urgently the browser should treat that request. The right strategy depends on whether the image is needed for the first view, whether it is likely to be the Largest Contentful Paint element, and how many other resources are competing for the network.

## Browser resource discovery

An image can load only after the browser knows its URL. Discovery usually happens while HTML is parsed. A preload link can expose the URL earlier. An image inserted later by client script is discovered later.

Discovery is the first loading decision. A critical image that is absent from the initial HTML starts late, even if its later request is marked urgent.

## Native lazy loading

`loading="lazy"` asks the browser to defer the image until it approaches the viewport. The distance threshold is a browser heuristic, not a fixed application constant.

Lazy loading reduces competition from images the traveler has not reached. It is appropriate for destination cards below the initial viewport, aircraft gallery images near the bottom of a page, and other non-critical images.

Lazy-loaded images still need reserved dimensions. An image without a box can fail to intersect the viewport as expected, and surrounding content can shift when the image later loads.

## Eager loading

`loading="eager"` loads the image immediately, regardless of its position. It disables lazy loading. It does not, by itself, insert a preload link.

Eager loading is appropriate when an image is visible in the initial view and should not wait for lazy-loading heuristics. An above-the-fold promotional destination image is a typical case.

## Resource preloading

Preloading asks the browser to discover and fetch a resource before it would otherwise encounter the image element. In HTML, that is a `link` with `rel="preload"` and `as="image"`. In Next.js 16, `preload` on the Image component inserts that hint.

Preloading is useful when a known LCP image should start earlier than parser discovery would allow. It is not a general instruction to load every important-looking image.

## Fetch priority

`fetchPriority` is a scheduling hint. `high` asks the browser to treat the request as more important relative to other requests. `low` asks for lower priority. `auto` leaves the decision to the browser.

Fetch priority does not independently disable lazy loading. A lazy image can still wait even if its priority is high. Priority influences scheduling after the request is eligible to start.

The hint should be used sparingly. If every image is high priority, the browser receives no useful distinction.

## Above-the-fold and below-the-fold content

Above-the-fold content is visible in the initial viewport. Below-the-fold content is outside that first view.

The distinction is useful and imperfect. Viewport size, device orientation, and layout all change what is initially visible. A strategy should follow the image's role on the intended layouts, not a single desktop screenshot.

## Critical resources and network contention

Critical resources are those the first view needs: HTML, CSS, important fonts, essential JavaScript, and the image that carries the main content.

Network contention happens when many requests compete for the same connection capacity. Preloading all images can delay CSS, fonts, and the actual LCP resource. Bandwidth competition is a reason to reserve urgency for the few resources that need it.

## Browser scheduling

The browser schedules requests according to its own priorities, then adjusts them with hints. An image, a stylesheet, and a script do not start with the same default importance.

Loading strategy works with that scheduler. It does not replace it. A hint can change relative priority. It cannot create bandwidth that the connection does not have.

## Distinct responsibilities

`loading="lazy"` defers image loading according to browser heuristics.

`loading="eager"` prevents lazy loading.

`fetchPriority="high"` is a browser scheduling hint.

`preload` enables earlier resource discovery through a preload link.

These mechanisms are related, and they are not interchangeable. Disabling lazy loading is not the same as preloading. Preloading is not the same as raising fetch priority. Raising fetch priority is not the same as making a lazy image load immediately.

## Next.js 16 behavior

The `priority` property is deprecated in Next.js 16. It previously combined preloading and loading behavior in one flag. The replacement is not a single mandatory substitute for every historical use.

`preload` restores explicit preloading. Use it when a known LCP image should be discovered earlier through a preload link.

`loading="eager"` is appropriate when the requirement is only to disable lazy loading. Official documentation says that in most cases an above-the-fold image should use `loading="eager"` to disable lazy loading, and may add `fetchPriority="high"` to ask the browser to prioritize that request over other images.

`preload` should not be combined indiscriminately with `loading` or `fetchPriority`. Documentation advises against using `preload` together with `loading`. If `fetchPriority` is set alongside `preload`, Next.js forwards that priority to both the image and the preload hint. That combination is available when the image also needs to be prioritized, and it should still be reserved for a justified case.

`preload` is not a mandatory replacement in every historical `priority` use case. If the earlier code only needed the image to load immediately, eager loading is the closer behavior. If the earlier code needed earlier discovery of a known LCP image, `preload` is the closer behavior.

React may automatically preload eagerly loaded images during server rendering under applicable conditions. That is React behavior during server rendering. It is distinct from setting `preload` on the Next.js Image component. An application should not assume that React's automatic behavior and the explicit `preload` prop are the same mechanism.

## Airline scenarios

### Primary landing page hero image

The hero image is a likely LCP candidate. It should not be lazy loaded. `examples/loading-strategies/HeroImage.tsx` uses `loading="eager"` with `fetchPriority="high"`. That disables lazy loading and asks the browser to prioritize the request.

The alternative, when earlier discovery is justified for a known LCP image, is `preload`. That alternative should not also set `loading`. The hero example does not use `preload`, so the two strategies are not combined.

The hero is not guaranteed to be the LCP element. A large heading or another image can become the LCP candidate depending on layout and viewport.

### Above-the-fold promotional destination image

A promotional image visible in the first view should load eagerly if lazy loading would delay it. High fetch priority is appropriate only if that image should compete ahead of other images. If several promotional images are visible, only the most important one should receive high priority.

### Destination cards below the initial viewport

Cards below the first view should keep native lazy loading. They need stable dimensions and accurate `sizes`. They should not be preloaded.

### Aircraft gallery images near the bottom of a page

Gallery images near the bottom should load lazily. Preloading them would spend bandwidth on images the traveler may never reach. `examples/loading-strategies/LazyLoadedImage.tsx` uses the default lazy behavior with reserved dimensions.

### Multiple competing images inside a responsive layout

A responsive layout can show one image on a narrow screen and several images on a wide screen. Preloading every candidate wastes bandwidth on images that the current layout may not treat as primary. High fetch priority on every competing image creates the same contention.

## Why preloading all images creates contention

Each preload starts a request. Those requests compete with critical CSS, fonts, JavaScript, and the image that actually matters for the first view.

A landing page that preloads the hero, every destination card, and every aircraft photograph can delay the resources required to render and use the page. The later images may also finish before they are needed, occupying bandwidth and cache without improving the first view.

## Image placeholders

### The placeholder prop

`placeholder` controls the visual shown while the final image loads. It affects perceived loading. It does not change the final image into a smaller transfer by itself.

### placeholder="empty"

`empty` shows no placeholder. This is the default. The reserved box remains empty, or shows the image background, until the image arrives.

### placeholder="blur"

`blur` shows an enlarged, blurred placeholder. It must be used with `blurDataURL`, except when a static import supplies that value automatically.

Do not use `placeholder="blur"` with a string source unless an appropriate `blurDataURL` is provided.

### Data URL placeholders

A data URL can be used as the placeholder value. It is embedded in the markup or component payload. A small data URL is appropriate. A large one increases HTML or JavaScript size.

### blurDataURL

`blurDataURL` supplies the low-quality image used for the blur placeholder. Static imports of supported raster formats can generate it automatically. Remote and string sources must provide it.

### Low-quality image placeholders

A low-quality placeholder is a small preview of the eventual image. It gives the traveler a sense of the content before the final resource arrives. It is still a separate representation from the optimized image.

### Perceived loading performance

A placeholder can make loading feel more continuous. The final image still has to be requested, transferred, and decoded. Perceived improvement is not the same as a smaller final transfer.

## How a blur placeholder differs from the final image

The blur placeholder is a tiny image, enlarged and blurred in place. The final image is the selected candidate, decoded at the resolution the browser chose. When the final image loads, the placeholder is removed.

Placeholders improve perceived loading behavior but do not inherently reduce the final image transfer size.

## Large Base64 placeholders

A Base64 data URL stores image bytes as text. Large placeholders increase the HTML or JavaScript payload that must arrive before or with the page. The placeholder should stay small.

## Placeholders, skeletons, and error fallbacks

An image placeholder is a temporary visual for the image while it loads.

A loading skeleton is a layout placeholder for content that is not ready, often a neutral block that reserves space for a card or section.

A fallback for an image error is shown when the image fails. It may be alternative text, a reserved empty state, or a replacement image.

These states answer different questions: still loading, content not ready, and failed to load.

If error handling requires component state or event callbacks, it needs a Client Component boundary. `onError` is a function prop and cannot be passed from a Server Component. Presentational examples in this collection do not add that client logic.

`examples/loading-strategies/ImageWithPlaceholder.tsx` requires a `blurDataURL` prop and uses `placeholder="blur"` with a string source. A demonstrably valid minimal data URL that an integrator may pass is:

```text
data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==
```

That value is a tiny GIF placeholder, not a destination photograph. A production placeholder should be a small preview of the actual image when one is available.

## Advantages and limitations

A deliberate loading strategy protects the first view and avoids unnecessary early requests. Placeholders can improve perceived loading.

The limitation is misuse. Eager loading, high priority, and preload all have a cost when applied too widely. Placeholders add payload and do not replace correct dimensions or candidate selection.

## Architectural implications

Classify images by role: likely LCP, visible but secondary, and below the fold. Give each role one loading strategy. Keep presentational images free of client state unless error handling truly requires it.

The next chapter explains formats and quality, which determine what those requests contain.
