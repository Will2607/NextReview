# Architecture and best practices

Image architecture decides who owns assets, how they move from source to browser, which system transforms them, and how the product remains correct when content, layout, or infrastructure changes. A Senior Frontend Engineer and a Solution Architect share that decision. Component props are only the visible edge of it.

## Image delivery architecture

A complete delivery architecture includes source storage, metadata, transformation, caching, markup, and browser selection.

Source storage holds the original image. Metadata records dimensions, alternative text, ownership, and version. Transformation produces the variants the layout needs. Caches store originals and variants. Markup declares candidates, sizes, and loading intent. The browser selects, requests, decodes, and paints.

If any stage is missing, the others cannot fully compensate. A well-configured component cannot invent dimensions that the content system never stored. A CDN cannot choose the correct `sizes` value for a grid it does not render.

## Asset ownership

Every image should have an owner.

Brand assets, such as airline logos, are usually owned by the design system or the application. Editorial assets, such as destination photographs, are usually owned by content management. Partner assets, such as operating-carrier logos in search results, are owned by the partner feed and must be treated as external content.

Ownership determines update process, cache invalidation, and who supplies alternative text.

## Image lifecycle management

An image has a lifecycle: creation, publication, replacement, and retirement.

Publication should include dimensions and accessibility text. Replacement should change the source identity when caches would otherwise keep the previous variant. Retirement should remove unused variants from content systems and, where operationally possible, from caches that would otherwise retain them until expiry.

## Design system integration

The design system should define image roles: logo, destination card, hero, gallery figure, and cabin illustration. Each role needs a default aspect ratio, fit behavior, loading expectation, and alternative-text rule.

Shared components such as `AirlineLogo`, `DestinationCard`, and `DestinationGallery` keep those rules consistent. A feature should not invent a new image treatment for the same role.

## Responsive design

Responsive image architecture starts with layout. Column counts, container width, padding, and gaps determine the slot. `sizes` describes that slot. CSS performs the layout. The browser selects the candidate.

JavaScript viewport detection is unnecessary for ordinary responsive images. It discovers layout later than the browser's own selection and can cause extra requests.

## Accessibility

### Meaningful alternative text

Alternative text should communicate the information the image contributes. A destination photograph that is the only description of a place needs text that identifies the scene. A photograph that accompanies a heading already naming the destination may need a shorter description, or may be decorative if it adds no information.

### Decorative images

A decorative image should use an empty `alt` attribute so assistive technology can skip it. An airline logo beside visible text that already names the airline is often decorative.

### Empty alt attributes

An empty `alt` is intentional. A missing `alt` is not the same thing. Decorative images still need the attribute, with an empty value.

### Avoiding redundant alternative text

Alternative text should not repeat a caption or adjacent label. If a figure caption already says "Lisbon waterfront at dusk", the image alternative can be shorter, or empty if the caption fully conveys the image's purpose and the image is not the only carrier of that information. The correct choice depends on whether the image itself must be announced.

### Functional images

A functional image, such as a logo that is the only content of a link, needs alternative text that describes the action or destination. "Northstar Air home" is more useful than "logo" when the image is the link.

### Image captions and semantic figures

A caption provides visible context. `figure` and `figcaption` associate that caption with the image. Galleries should use this structure when each image has a caption.

### Images containing text

Text inside an image is difficult to resize, translate, and read with assistive technology. Promotional banners should keep essential text in the document. If text must appear in the image, the same information should also be available as text.

### Information that must remain understandable without images

A booking confirmation, a fare rule, or a flight status must remain understandable if images fail to load. Alternative text and surrounding content carry that meaning.

The correct alternative text depends on the image's purpose and the surrounding content. The same photograph can be informative in a gallery and decorative beside a complete textual description.

## Rendering performance

Rendering performance depends on discovery time, transferred bytes, decoding cost, and layout stability. Critical images should be discoverable early and sized for their slot. Non-critical images should wait. Every image should reserve space.

`next/image` helps when its generated markup and loader match the deployment. It does not remove the need to choose sources, sizes, and loading strategy.

## Infrastructure responsibilities

Infrastructure owns transformation capacity, cache storage, header forwarding, and availability. The frontend owns markup, layout, and content metadata. Content teams own source quality and replacement.

A proxy or CDN in front of the optimizer must forward `Accept` when format negotiation depends on it. A multi-instance deployment must decide whether optimized variants are local to each instance or shared.

## Cache strategies

Static imports can use long-lived immutable caching because their URLs change with content. Public files need more conservative caching. Optimized variants use the image cache lifetime, which in Next.js 16 is at least four hours by default and may be longer when the upstream lifetime is longer.

Versioned URLs are the practical invalidation strategy when a replacement must appear before expiry. Route revalidation should not be assumed to clear image variants.

## Content management

CMS images should arrive with URL, dimensions, alternative text, and a version identifier. The application should not fetch the image merely to discover its size. Editorial replacement should update the version so caches do not keep the previous photograph indefinitely.

## Security

Remote optimization should use narrow `remotePatterns`. Local optimization can be limited with `localPatterns`. Local IP access and SVG pass-through should remain disabled unless a reviewed requirement exists. Custom loaders must enforce their own origin and path restrictions.

Private images need authorization from the system that owns them. The default optimizer does not forward arbitrary authentication headers.

## Operational scalability

Transformation cost appears on cache misses. Cold requests, many variants, and many formats increase CPU, memory, and storage. Limiting sources, widths, qualities, and formats keeps that growth bounded.

Ephemeral hosting and multiple instances can repeat transformation work if caches are not shared. Managed platforms may hide that detail, and they may also implement it differently.

## Maintainability

Maintainable image code uses shared components, explicit dimensions, and layout-specific `sizes`. It avoids deprecated props, unnecessary client boundaries, and one-off remote hosts added without configuration review.

## Observability

Image delivery should be observable through request URLs, selected candidates, transferred bytes, cache headers, and field performance metrics. A regression often appears first as larger transfers, unexpected candidate widths, or a changed LCP element.

## Comparing delivery approaches

### Bundled static image imports

Static imports provide metadata, content hashes, and immutable caching. They fit application-owned images known at build time. They fit poorly for editorial images that change without a deployment.

### Public application assets

Public assets are easy to reference by path. They need explicit dimensions when used as strings. They may change without a URL change, so caching is more conservative. They fit stable application files such as logos.

### Remote CMS images

Remote CMS images let editors publish without rebuilding the application. They need allowlists, stored dimensions, and a replacement strategy. They depend on remote availability.

### Default Next.js image optimization

The default optimizer generates variants on demand and caches them. It fits a server deployment that can transform images and store the results. It does not run as the default loader in a static export.

### External image CDNs

An external CDN can transform and cache images close to travelers, and it can serve static exports through a custom loader. It adds a service dependency and requires the loader to enforce URL safety.

### Pre-generated image variants

Pre-generated variants are produced ahead of requests and served as static files. They fit predictable asset sets and deployments without on-demand transformation. They require a generation step and storage for each variant.

### Native HTML img

Native `img` gives direct control over markup and avoids the optimization service. It is appropriate when the application already serves correctly sized files, when a simple image does not benefit from optimization, or when the surrounding system cannot use `next/image`. Responsive behavior must then be declared manually.

## When each approach is appropriate

Use `next/image` when the application wants generated responsive markup, layout reservation, and a supported loader. Configure it for the actual layout and source policy.

Use native `img` when manual markup is sufficient, when an image is already optimized and sized, or when a constraint of the Image component does not fit the case. Native markup can still be responsive, lazy, and dimensioned.

Use an external transformation service when the deployment cannot run the default optimizer, when images already live in a CDN designed for transformation, or when many applications share one image platform.

No approach is universally superior. The right choice follows source ownership, deployment capability, and layout requirements.

## Common anti-patterns

**Loading unnecessarily large source images.** A large source displayed in a small card wastes transfer and decoding.

**Missing width and height.** Without intrinsic dimensions or a reserved container, layout can shift when the image arrives.

**Using fill without reserving container space.** A filled image needs a positioned parent with a real size.

**Incorrect sizes declarations.** A wrong slot estimate selects the wrong candidate width.

**Using sizes as a replacement for CSS layout.** `sizes` describes the slot. It does not create the layout.

**Preloading every image.** Extra preloads compete with critical resources.

**Applying high fetch priority to every image.** The hint loses meaning when everything is urgent.

**Lazy loading an important LCP image.** Deferring the main image delays a likely LCP candidate.

**Using unnecessarily high quality settings.** Extra quality can add bytes without a visible benefit, and unsupported values are coerced or rejected.

**Using raster images for simple vector logos.** A raster logo scales less cleanly and may be larger than a trusted SVG.

**Processing arbitrary remote URLs.** Unrestricted server-side fetching widens the security boundary.

**Enabling unsafe configuration options without justification.** Local IP access and SVG pass-through exist for exceptional cases.

**Excessively broad remotePatterns.** A wide allowlist permits more remote fetches than the product needs.

**Generating too many image variants.** Extra widths, qualities, and formats increase transformation and storage.

**Ignoring cache invalidation.** Replacing a source without changing its identity can leave the previous variant visible.

**Assuming optimized images always improve performance.** Optimization helps when it reduces unnecessary work. A poor source, layout, or loading strategy can still perform badly.

**Introducing unnecessary Client Component boundaries.** Presentational images do not need client state. Function props do.

**Replacing semantic image content with CSS background images without considering accessibility.** A background image has no `alt` text. Informative images should remain content images.

## Performance validation

Engineers can investigate image performance manually. This collection does not execute those tools.

**Chrome DevTools Network panel.** Inspect requested image URLs, transferred bytes, timing, priority, and cache status.

**Chrome DevTools Performance panel.** Inspect LCP candidates, layout shifts, and the timing of image rendering.

**Lighthouse.** Inspect laboratory diagnostics for image sizing, formats, and layout stability.

**PageSpeed Insights.** Compare laboratory diagnostics with field data when field data is available.

**Real User Monitoring.** Observe LCP, CLS, and INP for real visits, including the 75th percentile.

**Browser performance APIs.** Observe Largest Contentful Paint entries, layout shift entries, and resource timing.

**Core Web Vitals.** Use the metrics as outcome signals, then inspect images only when they are part of the cause.

Inspect requested image URLs, selected `srcset` candidates, transferred bytes, resource priority, request timing, cache behavior, rendered dimensions, intrinsic dimensions, LCP candidates, and layout shifts.

Laboratory measurements come from a controlled run. Field measurements come from real visits. Cold cache measurements include first-time fetches and transformations. Warm cache measurements reuse stored responses. A warm cache result does not describe the first visit, and a laboratory result does not describe every traveler.

### Conceptual manual validation procedure

1. Open the page in a browser with the Network panel available.
2. Load the page with an empty cache and record image requests, candidate URLs, transferred sizes, and priorities.
3. Compare the selected candidate width with the rendered image width and the device pixel ratio.
4. Check that image boxes keep their size while images load.
5. Identify the LCP candidate and note whether it is an image, when it was discovered, and whether it was lazy loaded.
6. Repeat the load with a warm cache and compare cache reuse.
7. Repeat at a narrow viewport and a wide viewport to confirm that `sizes` and layout still agree.
8. Review field metrics separately if real-user data is available.

This procedure is a review method. It is not a claim that the examples were measured.

## Enterprise airline image strategy

### Landing page hero images

**Source.** Application or campaign assets, often a high-resolution photograph prepared for the landing page.

**Format.** Photographic source, with optimizer delivery in a configured modern format when negotiation selects one.

**Layout.** Full-width container with reserved aspect ratio.

**Loading.** Eager loading with high fetch priority, or explicit preload when earlier discovery of a known LCP image is justified. Do not lazy load the hero.

**Caching.** Cache optimized variants. Version the source URL when the campaign image changes.

**Accessibility.** Meaningful alternative text for the campaign scene. Keep campaign headlines as real text.

**Security.** Prefer local or allowlisted sources. Do not accept arbitrary campaign URLs.

**Infrastructure.** The hero is sensitive to cold transformation cost. A cached variant matters for repeated visits.

### Airline logos

**Source.** Bundled or public brand assets.

**Format.** Trusted SVG, or PNG when a raster file is required.

**Layout.** Fixed display size with `object-fit: contain`.

**Loading.** Eager only when the logo is part of the initial header and must appear immediately. Otherwise default loading is acceptable for a small mark.

**Caching.** Static imports can be immutable. Public logos need a replacement plan if the filename stays the same.

**Accessibility.** Empty alternative text when the airline name is already visible. Include the airline name when the logo is the only identification.

**Security.** Serve trusted SVG as unoptimized image content. Do not enable SVG pass-through for convenience.

**Infrastructure.** Logos are small. Correct format and caching matter more than aggressive transformation.

### Destination cards

**Source.** CMS or allowlisted media host, with stored dimensions.

**Format.** Photographic source and optimized photographic delivery.

**Layout.** Consistent aspect ratio, `object-fit: cover`, and `sizes` matched to the card grid.

**Loading.** Lazy loading when the cards are below the initial viewport.

**Caching.** Version CMS URLs on replacement. Allow the optimization cache to reuse variants.

**Accessibility.** Describe the destination scene when the image adds information. Avoid repeating the card heading unnecessarily.

**Security.** Allow only the media host and destination path prefix.

**Infrastructure.** Many cards mean many variants. Accurate `sizes` reduces unnecessary large candidates.

### Promotional campaigns

**Source.** Campaign assets from marketing, often time-limited.

**Format.** Photographic or designed banners, with readable text preserved outside the image when possible.

**Layout.** Reserved banner ratio. Art direction may supply a different crop for narrow screens.

**Loading.** Treat an above-the-fold campaign image as critical. Lazy load later campaign images.

**Caching.** Campaign replacement should change the source identity.

**Accessibility.** Do not rely on text inside the image as the only copy of the offer.

**Security.** Campaign hosts must be allowlisted explicitly.

**Infrastructure.** Short-lived campaigns still create variants that occupy cache until expiry.

### Flight search result logos

**Source.** Partner or carrier logo assets, often remote.

**Format.** SVG or small PNG with transparency.

**Layout.** Small fixed size, contained rather than cropped.

**Loading.** Lazy loading is appropriate for logos below the first results. Visible first-result logos can load eagerly if they are needed immediately.

**Caching.** Partner logos change infrequently. Cache them, and version them when a carrier mark changes.

**Accessibility.** If the carrier name is shown as text, the logo can be decorative. If not, include the carrier name.

**Security.** Allow only known partner asset hosts and paths. Do not optimize arbitrary logo URLs from a search query.

**Infrastructure.** Many small logos should not each request an oversized candidate. Fixed-size markup is appropriate.

### Aircraft photographs

**Source.** Fleet content, often CMS-managed.

**Format.** Photographic encoding.

**Layout.** Stable card or gallery ratio.

**Loading.** Lazy loading for non-critical placement.

**Accessibility.** Identify the aircraft when the photograph conveys that information. Do not treat illustrative fleet data as factual specifications.

**Security.** Use allowlisted fleet media paths.

**Infrastructure.** Gallery images should not all be preloaded.

### Cabin class illustrations

**Source.** Product content for Economy, Premium Economy, Business, and First Class.

**Format.** Photograph or designed illustration, chosen from content characteristics.

**Layout.** Consistent illustration ratio across cabin options.

**Loading.** Lazy load illustrations that appear after the traveler reaches cabin selection, unless one is visible immediately.

**Accessibility.** Cabin names and features must remain available as text.

**Security.** Serve trusted local illustrations or allowlisted content images.

**Infrastructure.** A small set of cabin images can be cached effectively if sources are stable.

### Booking confirmations

**Source.** Small brand marks and optional destination thumbnails.

**Format.** Logo format for marks. Photographic thumbnail only if it adds confirmation context.

**Layout.** Stable small dimensions so confirmation text does not shift.

**Loading.** Confirmation content should remain readable before optional images arrive.

**Accessibility.** Confirmation details must not depend on images.

**Security.** Do not expose private booking images through a public optimizer path.

**Infrastructure.** Confirmation pages should not wait on large decorative images.

### Responsive destination galleries

**Source.** CMS gallery records with identifiers, sources, captions, and dimensions.

**Format.** Photographic delivery with responsive candidates.

**Layout.** Responsive grid with consistent ratios and semantic figures.

**Loading.** Lazy load gallery images. Do not preload every image.

**Accessibility.** Captions and alternative text should work together without redundant repetition.

**Security.** Gallery sources must stay within the media allowlist.

**Infrastructure.** A gallery can request many variants. Lazy loading and accurate `sizes` limit that work.

### CMS-managed content

**Source.** Editorial system with metadata.

**Format.** Stored originals, transformed for delivery.

**Layout.** Components supply the layout contract. Editors supply the content.

**Loading.** Depends on where the content appears.

**Caching.** Versioned URLs and documented cache lifetimes.

**Accessibility.** Editors should provide alternative text as part of publication.

**Security.** CMS hosts and paths belong in the allowlist. Editorial URLs are still remote sources.

**Infrastructure.** CMS availability affects image availability. Fallbacks should preserve the textual content.

## Architectural decision scenarios

### Scenario: brand logo in the application header

The logo is application-owned, small, and visible immediately. A trusted SVG in `public` or a static import is appropriate. Use `object-fit: contain`. Use empty alternative text if the airline name is already present. Do not rasterize the logo merely to send it through photographic optimization.

### Scenario: destination grid on a marketing page

The images are photographic and appear in one, two, or three columns. Use `next/image` with reserved aspect ratios and `sizes` derived from that grid. Lazy load cards below the first view. Allowlist the media host if the images are remote.

### Scenario: static export of a campaign microsite

The default on-demand optimizer is unavailable. Use a custom loader that points at an external transformation service, or serve pre-generated variants. Do not assume `/_next/image` will transform images in the exported site.

### Scenario: private aircraft inspection images

The images require authorization. Do not pass them to the default optimizer expecting authentication headers to be forwarded. Serve them through an authorized application path, or through short-lived signed URLs issued by the owning system. `unoptimized` alone does not solve authorization.

## Conceptual review

Browser image behavior is the foundation. The browser discovers resources, selects candidates, requests or reuses them, decodes pixels, and paints the result. CSS determines the rendered box. Density determines how many pixels that box needs.

React renders the component tree and, for server rendering, can emit image markup before hydration. `next/image` does not require a Client Component unless a function prop is used.

Next.js Image generates browser markup, candidate URLs, and loading attributes. The default loader points those URLs at the optimization API. The component does not itself guarantee optimal performance.

Responsive design supplies the layout that `sizes` must describe. Resolution switching and art direction solve different problems.

Image optimization selects sources, dimensions, formats, quality, and loading strategy. It reserves space and preserves accessibility.

Caching stores originals and variants. The image cache is separate from data, route, and client navigation caches.

Performance depends on discovery, bytes, decoding, layout stability, and competition with other resources. Validation distinguishes laboratory, field, cold-cache, and warm-cache observations.

Security depends on allowlists, redirect limits, local network restrictions, and careful SVG handling. Custom loaders must enforce their own rules.

Frontend architecture assigns ownership across content, components, infrastructure, and operations. The durable practice is to deliver the image the layout needs, at the time it is needed, from a source the system is allowed to use.

This review completes the images collection. It does not continue into later optimization topics.
