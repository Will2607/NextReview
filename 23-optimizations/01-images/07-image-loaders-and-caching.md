# Image loaders and caching

Image delivery is a chain of responsibilities. The React component describes the image. A loader generates URLs. The browser selects a candidate and requests it. An optimization service, when one is used, returns a variant. Caches store original assets and optimized results so later requests can reuse them.

## What an image loader is

An image loader is the function that turns an image source, a requested width, and a quality value into a URL. The Image component calls the loader for each candidate it needs to describe.

The loader does not decide layout. It does not paint the image. It produces the address the browser will request.

## Loader responsibilities

A loader receives:

- `src`, the image source.
- `width`, the candidate width.
- `quality`, the requested quality, which may be omitted.

It returns a URL string. That URL may point at the built-in optimizer, or at an external service that understands width and quality parameters.

## Image URL generation

URL generation must be deterministic and safe. The same source, width, and quality should produce the same URL, so caches can reuse the result. Values placed in the URL must be encoded so that path characters do not break the request.

## The default Next.js loader

The default loader generates URLs for the built-in Image Optimization API. The browser requests those URLs. The Next.js server, when it provides that API, returns the optimized image.

## The built-in Image Optimization API

The optimization endpoint is conceptually served at `/_next/image`. The `images.path` configuration can change the URL that `next/image` writes into markup, but the server still serves the API at `/_next/image`, with `basePath` if one is configured. A custom path requires a proxy or CDN to route those requests correctly.

Representative request parameters are:

- `url`, the source image identity.
- `w`, the requested width.
- `q`, the requested quality.

An illustrative request is:

```text
/_next/image?url=%2Fimages%2Fdestination.jpg&w=828&q=75
```

`url=%2Fimages%2Fdestination.jpg` is the encoded source path `/images/destination.jpg`. `w=828` requests a width of 828 pixels. `q=75` requests quality 75, the default quality.

The exact generated widths depend on image configuration and component usage. The example shows the shape of a request, not the complete set of candidates a component will emit.

## Responsibilities in the delivery path

**The React Image component** renders image markup and asks the loader for candidate URLs.

**The image loader** generates those URLs. It does not transform pixels.

**The browser** selects a candidate, requests it or reuses a cached response, decodes the result, and paints it.

**The image optimization endpoint** receives the request, checks configuration and cache state, and returns an image.

**The original image source** supplies the bytes that will be transformed, either from the local application or from an allowed remote host.

**The image encoder** decodes the source and encodes the requested variant when a new variant must be produced.

**The optimization cache** stores produced variants so a later equivalent request can reuse them.

## Conceptual architecture diagram

```text
React Image component
    |
    v
Generated image markup and candidate URLs
    |
    v
Browser selects an image candidate
    |
    v
Image Optimization API
    |
    v
Cache lookup
    |
    +-- Cache hit --> Return cached image
    |
    +-- Cache miss
            |
            v
        Retrieve source image
            |
            v
        Decode and transform image
            |
            v
        Encode optimized variant
            |
            v
        Store optimized variant
            |
            v
        Return optimized image
```

**React Image component.** The component receives source, alternative text, and sizing props, then prepares the markup the browser will parse.

**Generated image markup and candidate URLs.** The loader produces one URL per candidate width. Those URLs are written into `src` and `srcset`.

**Browser selects an image candidate.** The browser uses layout hints, density, and available candidates to choose one URL.

**Image Optimization API.** The selected URL reaches the optimization endpoint when the default loader is in use.

**Cache lookup.** The service looks for a stored variant that can satisfy the request. A fresh stored variant can be returned without transforming the source again.

**Cache hit.** The cached image is returned. This avoids repeating decode, resize, and encode work.

**Cache miss.** No usable stored variant is available, so the service must produce one.

**Retrieve source image.** The service reads the local source or fetches the allowed remote source.

**Decode and transform image.** The source is decoded and resized to the requested width, preserving aspect ratio according to the optimizer's rules.

**Encode optimized variant.** The transformed image is encoded in the negotiated format and requested quality.

**Store optimized variant.** The result is stored for later requests, subject to the deployment's cache storage.

**Return optimized image.** The response is sent to the browser, which can also store it according to HTTP cache headers.

Stale cache entries and revalidation are separate from this simplified hit-or-miss picture. A stored variant can exist and still be stale. A stale entry may be revalidated against the upstream source, depending on cache lifetime and upstream headers. Not every lookup is limited to a binary fresh hit or a complete miss.

This diagram is a conceptual model of responsibilities. It is not the exact internal implementation of every Next.js version or deployment platform. Managed hosting may store optimized images differently from a self-hosted server.

## Custom image loaders

### The loader prop

The `loader` prop supplies a custom loader for one Image instance. Because it is a function, it requires careful handling at the Server Component boundary. Official documentation places a custom loader in a Client Component when it is passed as a prop.

### The loaderFile configuration

`images.loaderFile` points at a module that exports a default loader function. Combined with `images.loader: 'custom'`, it applies that loader to Image instances without passing a function prop. The path is relative to the project root.

### The custom loader contract

The function receives `src`, `width`, and `quality`, and returns a URL string. `quality` may be undefined, so the loader should supply a default when the external service requires one.

### URL construction and encoding

The loader should build URLs from a fixed origin and a restricted asset path. Source values and query values should be encoded. Untrusted input should not become an unrestricted destination URL.

### External image transformation parameters

External services often express width and quality as query parameters or path segments. The loader maps Next.js loader arguments onto that service's URL scheme.

## A custom loader generates a URL

A custom loader normally generates a URL. It does not inherently download, resize, compress, or encode the image itself. Those transformations are performed by the service receiving the generated URL.

If that service does not exist, the generated URL does not optimize anything. The loader is only the address builder.

## Conceptual custom CDN integration

`examples/loaders/custom-image-loader.ts` builds URLs for `https://images.example.com`. That hostname is a reserved example domain. It does not provide a real CDN service. The resulting URLs represent a hypothetical integration.

The loader accepts restricted local asset paths under `/images/`, selects an allowed width, and uses quality 75 unless another allowed quality is supplied. Invalid sources resolve to a fixed unavailable-image path on the same illustrative origin rather than to an arbitrary URL.

## Delivery modes compared

**Built-in optimizer.** The default loader sends requests to the Next.js optimization API. Configuration such as `remotePatterns`, formats, and qualities applies to that API.

**Per-component custom loader.** One image uses a function that generates URLs for another service. The function must be usable from the component that renders the image.

**Global custom loader.** `loaderFile` applies one URL scheme across the application. This is also the documented approach for responsive images in a static export.

**Unoptimized images.** The browser requests the source directly. Optimization configuration that belongs to the default API does not apply.

**External image transformation service.** A CDN or image service receives the generated URL and performs resizing, format conversion, and caching according to its own rules.

## Server Component compatibility

A Server Component can render `next/image` with the default loader or with a configured global loader. A function-valued `loader` prop cannot be serialized from a Server Component.

An appropriate Client Component integration, shown only as documentation, is:

```tsx
"use client";

import Image from "next/image";
import customImageLoader from "../loaders/custom-image-loader";

export function CdnDestinationImage() {
  return (
    <Image
      loader={customImageLoader}
      src="/images/destinations/lisbon.jpg"
      alt="Lisbon waterfront at dusk"
      width={1200}
      height={800}
      sizes="(max-width: 48rem) 100vw, 28rem"
    />
  );
}
```

A global loader integration, also documentation only, is:

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    loader: "custom",
    loaderFile: "./examples/loaders/custom-image-loader.ts",
  },
};

export default nextConfig;
```

The `loaderFile` path must match the location chosen during manual integration. This collection does not modify application configuration. The loader file would need to live at the configured path, and the hypothetical CDN would need to exist before those URLs could return images.

## Caching

### Original asset caching

Original assets are the source files. Static imports can be cached immutably because their URLs include content hashes. Public files use more conservative caching because the same URL may later serve different contents.

### Optimized variant caching

An optimized variant is a derived image: a particular width, quality, and format of a source. The optimization cache stores those variants so later requests can reuse them.

### Browser caching

The browser stores image responses according to `Cache-Control` and related headers. A fresh response can be reused without contacting the server. `immutable` tells the cache that the response will not change while it remains fresh.

### CDN caching

A CDN can store image responses closer to travelers. It must vary cached responses by the request properties that change the image, including format negotiation when `Accept` affects the output.

### Server-side image cache storage

The default optimizer can write optimized images to disk so later requests can be served from that cache. Storage location and persistence depend on the deployment. A custom cache handler can replace the default disk behavior.

### HTTP Cache-Control and Time to Live

`Cache-Control` describes whether a response may be stored and how long it remains fresh. Time to Live is the freshness duration. After that duration, a cache may revalidate or replace the entry.

### Cache hits, misses, stale variants, and revalidation

A cache hit returns a stored response. A cache miss requires the source or the origin to produce the response. A stale variant is stored but no longer fresh. Revalidation checks whether the stored response can still be used or must be replaced.

## What an optimized variant may depend on

An optimized variant may depend on source image identity, requested width, requested quality, and negotiated output format. Those inputs change the bytes that should be returned.

This collection does not claim an exact internal cache key composition. The dependency list describes the information that distinguishes variants, not a verified internal key format.

## Next.js 16 cache lifetime

`minimumCacheTTL` defaults to `14400` seconds, which is four hours. The previous default was 60 seconds. The longer default reduces revalidation cost for images whose upstream response has no useful cache header.

The optimized image expiration uses the greater of the configured minimum TTL and the relevant upstream cache lifetime, according to documented behavior. `minimumCacheTTL` is therefore a minimum, not necessarily the maximum cache duration. If the upstream `Cache-Control` lifetime is longer, that longer lifetime is used.

There is no documented mechanism to invalidate the optimization cache on demand. Changing the `src`, including a versioned URL, is the practical way to make a replacement visible before the cached variant expires. Cached files may also be removed manually from the image cache directory on a self-hosted server.

## Source updates and cache invalidation

**Source image updates.** Replacing a file while keeping the same URL can leave optimized variants in place until they expire.

**Versioned image URLs.** A version query or a new filename changes the source identity, which produces a different request.

**Content-hashed filenames.** Static imports change URL when content changes, which avoids serving an old immutable asset under a new identity.

**Cache invalidation limitations.** Because on-demand invalidation is not available, long minimum lifetimes make replacement slower unless URLs are versioned.

**Immutable static image imports.** These are the preferred long-lived cache case, because the URL identifies the content.

**Cache storage growth.** Each width, quality, and format can add another stored variant. More candidates and more formats increase storage.

**Multiple image variants and multiple formats.** A destination photograph requested at several widths, and stored as both WebP and AVIF, occupies more cache space than a single original file.

## Distinct caches

The image optimization cache is distinct from:

- **React memoization**, which reuses rendered results or computed values during rendering.
- **Next.js Data Cache**, which stores fetched data for server rendering.
- **Full Route Cache**, which stores rendered route output.
- **Client-side Router Cache**, which stores route payloads in the browser for navigation.

Those caches were studied in earlier caching lessons. They have their own lifetimes and invalidation rules.

Route revalidation should not automatically be assumed to invalidate optimized image variants. Revalidating a page can refresh route or data output. An optimized image variant remains governed by the image cache lifetime and the source URL.

## Deployment considerations

**Managed hosting.** A hosting platform may provide its own image optimization and cache storage. Behavior can differ from a self-hosted server.

**Self-hosted Next.js applications.** Image optimization works with `next start` when the default loader is used. The application server performs transformation and stores optimized images according to its cache configuration.

**Persistent storage.** A persistent disk can retain optimized variants across restarts.

**Ephemeral filesystems.** A short-lived filesystem loses local cache when the instance is replaced. Cold requests then transform images again.

**Multiple application instances.** Each instance may keep its own local image cache unless storage is shared. The same variant can be generated more than once.

**Shared caches.** A shared store or a CDN in front of the optimizer can reuse variants across instances, if the deployment provides that layer.

**CDN-based image optimization.** An external service can own transformation and caching. The application loader then generates URLs for that service.

**CPU usage, memory usage, and cold image requests.** A cache miss decodes, resizes, and encodes. That work uses CPU and memory. A cold request is more expensive than returning a stored variant.

**Infrastructure scaling.** Many simultaneous cold transformations can load the server. Cache hits scale more easily than repeated encoding.

Deployment architecture affects image caching and transformation cost. Not every hosting provider implements the same cache behavior.

## Static export

Built-in on-demand image optimization with the default loader is not supported for static export. A static export has no Next.js server at request time to transform images.

Supported alternatives include a custom image loader that points at an external transformation service, or pre-generated image variants served as static files. `images.unoptimized` can also disable optimization while leaving other Image component behavior in place.

This collection does not implement deployment configuration.

## Advantages and limitations

Loaders separate URL generation from image transformation. Caching makes repeated variant requests cheaper than repeated encoding.

The limitations are operational. Custom loaders must implement their own safety rules. Caches can serve stale variants. Static export cannot use the default on-demand optimizer. Multiple instances may not share a local cache.

## Architectural implications

Decide who generates URLs, who transforms images, and where variants are stored. Version source URLs when replacements must appear promptly. Keep the image cache mentally separate from route revalidation.

The next chapter explains the configuration that constrains this delivery path, and the security reasons for those constraints.
