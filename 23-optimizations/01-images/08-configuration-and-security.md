# Image configuration and security

Image configuration decides which sources may be optimized, which widths and qualities may be requested, how long variants remain cached, and which dangerous capabilities stay disabled. Those settings are architectural controls. They limit server-side fetching, transformation cost, and the kinds of content the optimization endpoint may return.

Configuration examples in this chapter are documentation only. This collection does not create or modify `next.config` files.

Most `images` options configure the built-in Image Optimization API. They do not automatically apply to custom loaders, unoptimized images, or external services. A custom loader must implement its own restrictions.

## images.remotePatterns

`remotePatterns` allows remote sources for the default optimizer. Each pattern can restrict protocol, hostname, port, pathname, and search parameters.

Exact matching is the safe default for a known asset host. A pattern that names one hostname, one protocol, and one path prefix allows the images the product uses and rejects the rest.

Omitting `protocol`, `port`, `pathname`, or `search` implies a broad wildcard for that field. That is not recommended, because it can allow optimization of URLs the application did not intend.

Narrowly scoped allowlists are preferable to unrestricted remote image access. The optimizer fetches allowed URLs on the server. A broad allowlist widens that server-side fetch surface.

### Search restriction differences

An omitted `search` restriction allows search parameters. That is broader than it first appears.

An explicitly empty search restriction, `search: ""`, requires the URL to have no query string.

A specific search value, such as `search: "?v=2"`, requires that exact query string.

These three states are different. Omitting the field is not the same as setting it to an empty string.

### Safe illustrative configuration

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
      {
        protocol: "https",
        hostname: "media.example.com",
        port: "",
        pathname: "/airlines/logos/**",
        search: "",
      },
    ],
  },
};

export default nextConfig;
```

`images.example.com` and `media.example.com` are illustrative hostnames. They are not claimed to serve images. The patterns allow HTTPS, a fixed host, no custom port, a specific path prefix, and no query string.

This configuration does not allow every hostname. It also avoids overly broad wildcards such as `**` across unrelated hosts.

### Wildcard behavior

`*` matches a single path segment or subdomain. `**` matches any number of path segments at the end, or subdomains at the beginning. `**` does not work in the middle of a pattern.

A subdomain wildcard can be appropriate for a controlled asset domain. It is still broader than an exact hostname and should be used only when those subdomains are owned and intended.

### Deprecated images.domains

`images.domains` is deprecated. It allows hostnames, but it cannot restrict protocol, port, or pathname, and it does not support the same pattern matching. Shared image hosts often serve many tenants, so hostname-only permission can allow more content than the application owns.

`remotePatterns` is the recommended replacement because it can restrict those additional parts of the URL.

## images.localPatterns

`localPatterns` restricts which local sources the built-in optimizer may process. A pattern can require a pathname prefix and a search rule.

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    localPatterns: [
      {
        pathname: "/images/**",
        search: "",
      },
    ],
  },
};

export default nextConfig;
```

A request for a local path outside the pattern is rejected. In Next.js 16, local image sources with query strings require `localPatterns.search` configuration.

`localPatterns` is an optimization allowlist. It is not a replacement for application authorization. A path that is allowed for optimization can still require access control if the underlying image is private.

## images.deviceSizes

`deviceSizes` lists larger candidate widths used when generating responsive `srcset` values. The documented default is `[640, 750, 828, 1080, 1200, 1920, 2048, 3840]`.

These widths influence how many variants can be requested. A shorter list reduces possible variants. A list that omits a needed width can force the browser to choose a less suitable candidate.

## images.imageSizes

`imageSizes` lists smaller widths concatenated with device sizes for images that provide `sizes`. The Next.js 16 default is `[32, 48, 64, 96, 128, 256, 384]`. The value `16` was removed from that default.

These widths should remain smaller than the smallest device size. They exist for images displayed below full viewport width.

## images.formats

`formats` lists optimizer output formats. The default is `['image/webp']`. Adding AVIF changes negotiation order and can increase cache storage because each format is cached separately.

Format configuration affects the built-in optimizer. A custom loader or CDN applies its own format behavior.

## images.qualities

`qualities` lists allowed quality values. In Next.js 16 the default is `[75]`.

A component quality outside the list is coerced to the closest allowed value. A direct optimization request with a disallowed quality returns `400`.

Limiting qualities limits the number of variants that can be produced and stored.

## images.minimumCacheTTL

`minimumCacheTTL` sets the minimum cache lifetime of optimized images, in seconds. The Next.js 16 default is `14400`, which is four hours.

The effective lifetime is the greater of this minimum and the upstream cache lifetime. A longer value reduces revalidation and makes source replacement slower unless the source URL changes.

## images.maximumRedirects

`maximumRedirects` limits how many redirects the optimizer follows when fetching a source. The Next.js 16 default is `3`. Setting the value to `0` disables redirects.

Redirects are followed for convenience. Documentation states that an allowed remote source that responds with a redirect is followed without validating `remotePatterns` again on the redirect location. That is why redirects should be limited, and why an application that does not need them may disable them.

This collection does not claim that every redirect destination is revalidated against `remotePatterns`. The documented behavior is the opposite: the redirect location is not checked against `remotePatterns` again.

## images.dangerouslyAllowLocalIP

`dangerouslyAllowLocalIP` controls whether the optimizer may fetch images from local IP addresses. The default is `false`.

The restriction exists because a server-side fetch of a local address can reach services on the internal network. Enabling the option is appropriate only for a private network case that has been reviewed, such as a self-hosted deployment with split-horizon DNS. It should remain disabled for ordinary public applications.

## images.dangerouslyAllowSVG

`dangerouslyAllowSVG` controls whether SVG sources may pass through the optimization API. It is disabled by default.

SVG can contain active content. When the optimizer serves an image from the application's own origin, an untrusted SVG can become a same-origin document risk. The recommended approach is to leave SVG optimization disabled and serve trusted SVG with `unoptimized`, which already happens automatically when `src` ends with `.svg`.

Enabling `dangerouslyAllowSVG` requires the associated protections: keep `contentDispositionType` at `attachment` unless there is a reviewed reason to change it, and keep a restrictive Content Security Policy so embedded scripts cannot execute.

## images.contentDispositionType

`contentDispositionType` sets the `Content-Disposition` header for images served by the optimization API. The default is `attachment`, which makes a direct visit download the image rather than display it as a document.

`inline` allows the browser to render the image when it is visited directly. That is more convenient and less defensive, especially if SVG pass-through is enabled.

This option applies to the Image Optimization API. It does not apply to unoptimized images or custom loaders.

## images.contentSecurityPolicy

`contentSecurityPolicy` sets the Content Security Policy header for images served by the optimization API. The default is `script-src 'none'; frame-src 'none'; sandbox;`.

That policy is intended to prevent SVG content served through the optimizer from executing scripts or loading frames if the image is visited directly. A stricter policy can further limit resource origins.

This option also applies only to the optimization API.

## images.loader and images.loaderFile

`loader` selects the loader mode. `loaderFile` points at a custom loader module. Together they replace default URL generation with application-defined URL generation.

These options configure how URLs are built. They do not, by themselves, apply the default optimizer's security checks to the external service.

## images.unoptimized

`unoptimized` disables optimization for all images when set in configuration. Individual images can also set the `unoptimized` prop.

Unoptimized delivery skips resizing, quality changes, and format conversion. It is appropriate when images are already prepared, when the deployment cannot optimize, or when a source such as SVG should be served directly.

## Additional documented limits

The current Image API reference documents `maximumDiskCacheSize`, which limits disk cache storage for optimized images, and `maximumResponseBody`, which limits the source image size the optimizer will fetch. The documented default response body limit is 50 MB.

`maximumResponseBody` is listed as added in Next.js `v16.1.2`. It should not be assumed to have been available in the original Next.js 16.0 release. Cache-size controls should be verified against the minor version actually deployed.

## Server-side request forgery

Server-side request forgery, or SSRF, is a class of problem in which a server is induced to make a request that the external caller could not make directly, or that reaches an unintended destination.

Server-side image fetching introduces this boundary because the optimizer retrieves the source on behalf of the request. If the source URL were unrestricted, the server could be asked to contact hosts that are not part of the image system.

The defensive controls are untrusted URL rejection, remote source validation through allowlists, private network address restrictions, and limited redirect handling. The optimizer should fetch only the image sources the application intends to publish.

This chapter describes those controls at the configuration level. It does not provide attack procedures.

## Why the Next.js 16 defaults exist

`maximumRedirects` defaults to 3 so a source cannot follow an unlimited redirect chain.

`dangerouslyAllowLocalIP` defaults to false so the optimizer does not fetch local network addresses by default.

`dangerouslyAllowSVG` is disabled by default because SVG is not a passive raster format and optimizer responses share the application origin.

The default `contentDispositionType` of `attachment` reduces the chance that a directly visited optimizer response is treated as an active document in the browser.

These defaults favor a smaller server-side fetch surface and safer handling of content that browsers might otherwise interpret more permissively.

## SVG security

SVG is different from conventional raster images because it is markup. It can include styles, links, and script. Processing untrusted SVG as if it were a photograph ignores that capability.

A trusted static SVG, such as an airline logo shipped with the application, can be rendered as an image. It should still be treated as application content, not as arbitrary user upload.

Untrusted SVG should not be served from the application origin without a reviewed policy. Using `unoptimized` avoids proxying the file through the optimization API. Remote untrusted SVG should not be copied onto the application origin merely to display it.

Content Security Policy and content disposition are the documented defenses when SVG pass-through is enabled. They are requirements of that exceptional configuration, not optional extras.

## Custom loader security

Custom image loaders do not automatically inherit all security protections of the default optimization endpoint. `remotePatterns`, `localPatterns`, local IP restrictions, SVG restrictions, content disposition, and Content Security Policy belong to the default API.

A custom loader should use a fixed CDN origin, restricted asset identifiers, and safe URL construction. It should validate input, allow only expected dimensions and quality values, and avoid turning caller input into an arbitrary remote URL.

If the external service requires authorization, that authorization belongs to the service integration. Signed image URLs can limit which transformations a client may request, and for how long. Signing keys must remain on the server. This collection does not create signing mechanisms, credentials, or secrets.

The educational loader uses a fixed illustrative origin and restricted paths. It is a URL builder for a hypothetical service, not a complete security boundary.

## Resource consumption

Excessive image transformations increase CPU consumption, memory consumption, cache storage, network bandwidth, and infrastructure cost. Each new width, quality, format, and source can become another transformation and another stored variant.

Limiting widths, qualities, remote sources, and supported formats controls that consumption. A small allowlist of sources and a small set of qualities produce fewer variants than an open transformation surface.

This collection does not estimate service pricing or infrastructure cost. The operational point is that transformation work and cache storage grow with the variety of requests the system accepts.

## Advantages and limitations

Narrow configuration reduces unintended fetches, unsafe content handling, and unnecessary variants. It also makes image behavior more predictable.

The limitation is operational strictness. A new CMS host or a new quality value must be added deliberately. That friction is useful when it prevents accidental exposure, and it must be part of the content workflow.

## Architectural implications

Treat image configuration as a security and capacity policy. Allow only the hosts, paths, qualities, and formats the product needs. Keep dangerous options disabled unless a reviewed requirement exists. Do not assume custom loaders inherit the default optimizer's protections.

The next chapter places these decisions in an enterprise image architecture.
