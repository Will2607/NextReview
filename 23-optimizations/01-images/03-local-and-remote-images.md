# Local and remote images

An image source determines who owns the file, when its dimensions are known, how it is cached, and which security checks apply. Next.js can render local public assets, statically imported files, remote URLs, content-management images, CDN assets, and URLs supplied at runtime. Those strategies look similar in markup and behave differently in the delivery architecture.

## Local public assets

The `public` directory stores static files that the application serves from the site root. A file at `public/images/airlines/northstar-air.svg` is referenced as `/images/airlines/northstar-air.svg`.

The browser-facing path starts from `/`. It does not include the word `public`. Writing `/public/images/airlines/northstar-air.svg` would request a different URL, and that URL is not the public-file convention.

Public assets are useful for files that are part of the application, such as an airline logo, and that are referenced by path rather than imported as modules.

When a public image is used as a string source, Next.js does not read the file during the component render to discover dimensions. Provide `width` and `height`, or use `fill` with a sized container.

Public files can be replaced without changing their URL. Because the URL stays the same, caches may continue to serve the previous file until their freshness rules allow a new response. Next.js documents that assets in `public` cannot be safely cached as immutable, because they may change. The default caching header for those assets is `Cache-Control: public, max-age=0`.

Replacement therefore has cache implications. A logo update that keeps the same filename may remain visible as the old logo for any cache that still holds the previous response. A versioned filename or a content hash makes replacement easier to reason about.

## Static image imports

A static import lets the bundler read a local image module and expose metadata to the component.

```tsx
import Image from "next/image";
import airlineLogo from "./northstar-air-logo.png";

export function ImportedAirlineLogo() {
  return (
    <Image
      src={airlineLogo}
      alt="Northstar Air"
      style={{ width: "10rem", height: "auto", objectFit: "contain" }}
    />
  );
}
```

This import is illustrative. The file `./northstar-air-logo.png` must exist before the example is integrated. A suitable study asset is a PNG of about 320 × 96 pixels. This collection does not create that file, and the TypeScript examples do not import a nonexistent binary asset.

The imported value is `StaticImageData`. For a supported image, that object includes the generated source path and the intrinsic `width` and `height`. Because those dimensions are known, the component can omit explicit `width` and `height` props.

Static imports also receive a content hash in the emitted asset URL. A content hash changes when the file contents change. That makes long-lived immutable caching safe: the URL identifies one specific file content. Next.js documents immutable static assets with `Cache-Control: public, max-age=31536000, immutable`.

For a static import of a `jpg`, `png`, `webp`, or `avif` file, `blurDataURL` is added automatically, unless the image is animated. Not every format receives blur metadata. SVG, animated images, and string sources do not get that automatic placeholder in the same way.

Static imports are appropriate when the image is known at build time and belongs to the application bundle. They are less appropriate for content that editors replace frequently through an external system.

## Remote images

A remote image is identified by an absolute URL. The default optimizer must fetch that URL on the server before it can produce a variant. Because the server performs that fetch, remote images require explicit configuration.

Remote dimensions are not known to Next.js at build time. Provide `width` and `height`, or use `fill`. Dimensions can come from trusted content metadata, such as a CMS response that already stores the image width and height. Components should not perform network requests merely to discover image dimensions. That extra request adds latency and couples rendering to the availability of the image host.

### remotePatterns

`images.remotePatterns` is the allowlist for remote sources processed by the default optimizer. A pattern can restrict protocol, hostname, port, pathname, and search parameters.

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.example.com",
        port: "",
        pathname: "/destinations/**",
        search: "",
      },
    ],
  },
};

export default nextConfig;
```

`images.example.com` is an illustrative hostname under a reserved example domain. It is not claimed to provide an image service.

Protocol restrictions prevent an allowed host from being requested over an unintended scheme. Hostname restrictions limit which servers the optimizer may contact. Port restrictions prevent unexpected services on the same host. Pathname restrictions limit which paths on that host may be optimized. Search restrictions limit query strings, which can otherwise create many variants or reach unintended resources.

A narrowly scoped pattern is safer than a broad host allowlist. The configuration chapter explains matching rules in more detail.

## External content management systems

A CMS often stores destination photographs, campaign banners, and editorial images outside the application repository. The application receives a URL and, ideally, dimensions, alternative text, and a content identifier.

CMS images are remote images from the optimizer's point of view, unless they are copied into the application. They need allowlist configuration, stable dimensions, and a plan for replacement.

Editors may replace an image while keeping the same URL. The optimization cache and any CDN cache then need a freshness or versioning strategy. A URL that includes a content version is easier to invalidate than a URL that never changes.

## Image CDNs

An image CDN stores or transforms images and serves them from an edge network. The application may still use `next/image`, either with the default optimizer fetching from the CDN origin, or with a custom loader that asks the CDN to transform the image.

A CDN can reduce origin load and place image responses closer to travelers. It also becomes part of availability. If the CDN cannot serve the source, the optimized response fails even when the application itself is healthy.

## Dynamically supplied image URLs

Search results, CMS entries, and partner feeds can supply image URLs at runtime. The component receives the URL as data.

Dynamic URLs still need a known host policy. An arbitrary URL from an untrusted source should not be passed to the default optimizer. The allowlist is the first control. Application code should also avoid constructing optimizer requests from unrestricted user input.

Dynamic sources usually need dimensions from the same data record. If dimensions are unknown, `fill` with a reserved aspect ratio can stabilize layout, provided the container is sized.

## Remote availability and reliability

External images depend on systems the application does not fully control.

**Remote server failures.** The origin may time out, return an error, or refuse the request. The image then fails to load.

**Expired image URLs.** Signed or temporary URLs can expire. A cached page that still contains an expired URL will request a resource the host no longer accepts.

**Authentication requirements.** Some image hosts require credentials. The default Image Optimization API does not forward arbitrary authentication headers when fetching a source image. A private image that requires those headers cannot be optimized through that default fetch path.

**Source image replacement.** A replaced source may remain cached as an optimized variant until the cache lifetime ends or the source URL changes.

**CDN availability.** Edge failures, stale variants, and origin outages all affect delivery.

**Placeholder and fallback strategies.** A placeholder can cover the loading interval. A fallback can present alternative text or a reserved empty state when the image fails. Fallback behavior that depends on `onError` needs a Client Component boundary.

## Authenticated and private images

`unoptimized` is not an automatic solution for every private image scenario. Serving the original URL to the browser may expose a private location, skip required authorization, or still fail if the browser cannot authenticate.

Legitimate approaches depend on the access model:

- Keep private images behind an application route that checks authorization and then returns the image.
- Use short-lived signed URLs issued by the system that owns the image, and treat those URLs as secrets with a limited lifetime.
- Serve authorized images as unoptimized only when the browser is allowed to request that URL directly and the image does not need optimizer transformation.
- Avoid placing private images on a public optimizer path that other users could request.

This collection does not implement authentication infrastructure. The architectural requirement is that authorization belongs to the system that owns the image, not to an incidental image prop.

## Airline logos and destination images

An airline logo is usually a small, stable brand asset. It can live in `public` or be statically imported. It should keep its full shape, so `object-fit: contain` is the usual fit. If the airline name is already visible beside the logo, the logo may be decorative and use an empty alternative. If the logo is the only identification of the airline, the alternative text should include the airline name.

A destination image is usually a photograph managed by content editors. It may come from a CMS or an image host. It needs dimensions or a reserved aspect ratio, a `sizes` value that matches the card or gallery, and alternative text that describes the destination scene when the image conveys information.

## Bundled assets, public assets, and externally managed content

Bundled static imports are known at build time, carry metadata, and can be cached immutably because their URLs include content hashes.

Public assets are served by path, are easy to reference, and may change without a URL change. Their caching is therefore more conservative.

Externally managed content is owned by another system. The application receives references, must allow the remote host, and must tolerate remote failure and replacement.

Choosing among them is an ownership decision. Brand marks that ship with the application fit bundled or public assets. Editorial destination photography fits externally managed content with explicit metadata and cache rules.

## Advantages and limitations

Local sources are predictable and can provide metadata. Remote sources let content change without a new application build. Both need dimensions, accessibility, and a cache strategy.

The limitation of remote optimization is the server-side fetch. It introduces availability, allowlisting, and authentication constraints that local files do not have.

## Architectural implications

Record image ownership with the content model. Store dimensions with remote images. Allow only the hosts and paths the product uses. Version URLs when replacement must become visible before a long cache lifetime ends.

The next chapter explains how the browser chooses among image candidates, and how Next.js generates those candidates.
