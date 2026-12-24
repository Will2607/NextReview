# Static Assets in Next.js

## 1. Introduction

Modern web applications require different types of resources to provide functionality, information and visual experiences to their users.

These resources may include:

- Images.
- Icons.
- Fonts.
- Stylesheets.
- JavaScript files.
- PDF documents.
- Audio files.
- Video files.
- JSON files.

Some of these resources do not require business logic or server-side computation whenever a user requests them.

For example, a banking application may display its corporate logo, provide a downloadable user guide and use illustrations to describe its financial products.

These resources can be delivered directly as files.

Delivering them efficiently is important because the performance of an application depends not only on its application logic but also on how its resources are stored, requested, cached and distributed.

Next.js provides different mechanisms for managing static resources according to their origin, purpose and lifecycle.

Understanding these mechanisms helps developers improve application performance, reduce unnecessary network requests and design more maintainable resource management strategies.

## 2. What Are Static Assets?

Static assets are resources that can be delivered without generating their content dynamically for each incoming request.

For example, consider the corporate logo of an e-commerce application.

Every customer requesting the same version of the logo receives the same image.

The server does not need to execute a pricing service, query a database or calculate business rules to generate that image.

It simply delivers the existing resource.

This differs from dynamic application data.

For example, the account balance displayed in a banking application depends on the authenticated customer and the latest financial information.

The application must retrieve or calculate the appropriate data for that particular request.

| Resource | Classification |
|---|---|
| Corporate logo | Static asset |
| Public product brochure | Static asset |
| CSS stylesheet | Static asset |
| Account balance | Dynamic data |
| Real-time flight availability | Dynamic data |
| Personalised payment information | Dynamic data |

The term static does not mean that a file can never change.

A corporate logo may be replaced during a future deployment.

The important distinction is that its content does not need to be generated independently for every request.

## 3. Static Assets and Static Rendering

Static assets should not be confused with static rendering.

Static rendering concerns how application pages are generated.

For example, Next.js may generate the HTML and associated rendering output of a product information page during a build.

Static assets are resources that the application references or distributes.

A statically rendered page may reference several static assets:

```text
Statically Rendered Product Page
              |
              +-- Product Image
              |
              +-- CSS Stylesheet
              |
              +-- JavaScript Bundle
              |
              +-- Downloadable Product Brochure
```

However, dynamically rendered pages can also reference static assets.

For example, a personalised banking dashboard may be rendered dynamically while displaying the same corporate logo for every customer.

The rendering strategy of a page does not determine whether every resource referenced by that page is static or dynamic.

## 4. The public Directory

Next.js provides a special directory named `public` for serving publicly accessible static files.

The directory is located at the root of the Next.js application.

Consider the following structure:

```text
banking-app/
├── app/
├── public/
│   ├── images/
│   │   ├── corporate-logo.png
│   │   └── credit-card.png
│   ├── icons/
│   │   └── bank.svg
│   └── documents/
│       └── mobile-banking-guide.pdf
├── package.json
└── next.config.ts
```

Next.js makes the files inside `public` accessible through corresponding URLs.

The directory does not become part of the public URL.

For example:

| File Location | Public URL |
|---|---|
| `public/images/corporate-logo.png` | `/images/corporate-logo.png` |
| `public/images/credit-card.png` | `/images/credit-card.png` |
| `public/icons/bank.svg` | `/icons/bank.svg` |
| `public/documents/mobile-banking-guide.pdf` | `/documents/mobile-banking-guide.pdf` |

These examples assume that the application is hosted at the root of a domain without a custom base path.

If the application uses a `src` directory, the `public` directory remains at the project root.

```text
banking-app/
├── src/
│   └── app/
├── public/
├── package.json
└── next.config.ts
```

The `public` directory is intended for files that can be accessed publicly.

It should not be used as a location for private customer documents or confidential application data.

## 5. How Static Assets Are Requested

Consider an application containing the following image:

`public/images/corporate-logo.png`

When the browser encounters a reference to:

`/images/corporate-logo.png`

It resolves that URL against the application's origin.

If the application is hosted at:

`https://bank.example.com`

The browser requests:

`https://bank.example.com/images/corporate-logo.png`

The request lifecycle can be represented as:

```text
Browser
   |
   | GET /images/corporate-logo.png
   v
Next.js Server or Hosting Infrastructure
   |
   v
Static Asset
   |
   v
HTTP Response
   |
   v
Browser Displays the Image
```

The browser does not need to know where the resource is physically stored within the source code.

The application or hosting infrastructure resolves the public URL to the corresponding resource.

Depending on the deployment architecture, the resource may be delivered by the Next.js server, a reverse proxy or a CDN.

## 6. Referencing Static Assets

Static assets can be referenced through standard HTML attributes, CSS or framework-specific components.

### Images

A public image can be referenced using its public URL.

For example:

```tsx
<Image
  src="/images/corporate-logo.png"
  alt="Corporate logo"
  width={180}
  height={48}
/>
```

This example assumes that the `Image` component has been imported from `next/image`.

Using a public image with `next/image` can provide image optimisation capabilities when the relevant optimiser is available.

However, placing an image inside the `public` directory does not automatically optimise every request for that image.

A direct request to the image URL can still deliver the original file.

### Downloadable Documents

Public documents can be referenced using ordinary links.

```tsx
<a href="/documents/mobile-banking-guide.pdf" download>
  Download mobile banking guide
</a>
```

This is appropriate because the document is intended to be publicly accessible.

The `download` attribute indicates that the browser should treat the link as a download where supported. It does not provide access control.

### Stylesheets

CSS can also reference public assets.

```css
.hero {
  background-image: url("/images/financial-products.jpg");
}
```

A root-relative URL begins at the domain root.

This behaviour becomes important when deploying an application under a custom base path, which is discussed later.

## 7. Build-Time Assets

Not every static asset originates from the `public` directory.

During compilation, Next.js generates resources required to execute the application in production.

These can include:

- JavaScript chunks.
- Generated CSS files.
- Imported image resources.
- Generated font resources.
- Other client-side build artefacts.

These resources are typically stored within the `.next/static` directory and exposed through URLs beginning with `/_next/static/`.

For example:

```text
Source Code
     |
     v
Next.js Build Process
     |
     v
.next/static/
     |
     +-- chunks/
     |
     +-- media/
     |
     +-- Other Generated Resources
```

The exact generated file names and directory contents depend on the framework version, bundler and application configuration.

These files are managed by Next.js.

Developers should not manually modify generated files or rely on their exact filenames in application source code.

Next.js determines which generated resources must be referenced by the application.

### public vs .next/static

| Aspect | public | .next/static |
|---|---|---|
| Origin | Developer-provided files | Build-generated resources |
| File names | Usually chosen by developers | Generated by the build process |
| Management | Application developers | Next.js and its bundler |
| Typical URL | `/images/logo.png` | `/_next/static/...` |
| Default caching | Conservative caching | Long-lived caching for immutable resources |
| Manual modification | Managed through source files | Should not be modified directly |

The distinction is important because the two resource categories have different lifecycle and caching characteristics.

## 8. Public URLs and Static Imports

Next.js supports referencing an image through a public URL and importing an image as a source-code dependency.

### Public URL

A public URL references a file that is accessible through the public directory.

For example:

`/images/corporate-logo.png`

The application generally needs to provide the image dimensions when required by `next/image`.

The URL can remain unchanged even when the underlying file is replaced.

### Static Import

A static import allows the build process to analyse the referenced image.

Consider an image stored alongside the application's source code.

```tsx
import Image from "next/image";
import corporateLogo from "./corporate-logo.png";

export function CorporateLogo() {
  return (
    <Image
      src={corporateLogo}
      alt="Corporate logo"
    />
  );
}
```

Next.js can obtain information about the imported image, including its dimensions.

Imported image resources can also benefit from build-generated filenames containing content hashes.

This creates a stronger relationship between the source resource and the build process.

| Aspect | Public URL | Static Import |
|---|---|---|
| Resource access | Predictable public URL | Generated asset reference |
| Image metadata | Usually provided explicitly | Can be inferred during compilation |
| URL versioning | Managed by developers | Managed by the build process |
| Typical use | Public documents and predictable asset URLs | Images referenced by application components |

Static imports are useful when resources are closely associated with application components.

The public directory is useful when files require stable, predictable URLs or independent public access.

## 9. Why Static Asset Caching Matters

Downloading the same resources repeatedly consumes network bandwidth and increases application loading time.

For example, a customer visiting different pages within a banking application may repeatedly encounter the same logo, icons, fonts and stylesheets.

Without effective caching, these resources may need to be downloaded repeatedly.

Caching allows clients and intermediate infrastructure to reuse previously retrieved responses.

```text
First Request:

Browser
   |
   v
Origin Server
   |
   v
Download Asset
   |
   v
Store Asset in Cache


Subsequent Request, While Fresh:

Browser
   |
   v
Cache
   |
   v
Reuse Stored Asset
```

Effective caching can provide several benefits:

- Reduced network transfers.
- Faster navigation.
- Reduced origin server load.
- Lower bandwidth consumption.
- Improved user experience.

However, caching also introduces an important challenge.

How can a browser determine whether a previously downloaded resource is still valid?

HTTP caching policies address this problem.

## 10. Cache-Control

The `Cache-Control` HTTP response header defines how browsers and intermediate caches may store and reuse a response.

Consider the following header:

```http
Cache-Control: public, max-age=3600
```

This indicates that the response is eligible for shared caching and can remain fresh for 3,600 seconds, subject to standard HTTP caching rules.

The freshness lifetime is measured in seconds.

When the response remains fresh, a cache may reuse it without contacting the origin server.

After its freshness lifetime expires, the response becomes stale and generally requires validation before reuse, unless applicable caching rules permit another behaviour.

### Common Cache Directives

| Directive | Purpose |
|---|---|
| `public` | Allows shared caches to store an otherwise cacheable response. |
| `private` | Restricts storage to private caches rather than shared caches. |
| `max-age` | Defines the response freshness lifetime. |
| `s-maxage` | Defines freshness for shared caches, overriding `max-age` there. |
| `no-cache` | Requires validation before a stored response is reused. |
| `no-store` | Instructs caches not to store the response. |
| `must-revalidate` | Requires validation before stale responses can be reused. |
| `immutable` | Indicates that the resource will not change during its freshness lifetime. |

These directives solve different problems.

For example, `no-cache` does not mean that a response cannot be stored.

It means that a stored response must be validated before reuse.

In contrast, `no-store` instructs caches not to retain the response.

This distinction is particularly important when dealing with sensitive documents.

## 11. Freshness and Revalidation

A stored response may become stale without its underlying content having changed.

HTTP cache validation allows the browser to determine whether its cached representation remains valid.

Two commonly used validation mechanisms are:

- ETag.
- Last-Modified.

### ETag

An ETag is a validator that identifies a particular representation of a resource.

Consider the following hypothetical response:

```http
HTTP/1.1 200 OK
Content-Type: image/png
Cache-Control: public, max-age=0
ETag: "logo-version-1"
```

The browser can store the response.

When validation becomes necessary, it may send a conditional request:

```http
GET /images/corporate-logo.png
If-None-Match: "logo-version-1"
```

If the representation has not changed, the server may respond:

```http
HTTP/1.1 304 Not Modified
```

The browser can continue using its existing representation without downloading the complete resource again.

If the resource has changed, the server can return a new response with the updated content and validator.

### Last-Modified

The Last-Modified mechanism uses the resource modification time.

A client may send an `If-Modified-Since` conditional request to determine whether the resource has changed.

Both mechanisms can reduce unnecessary data transfers.

However, validation may still involve a network request.

Long-lived fresh assets can avoid that request while their freshness lifetime remains valid.

## 12. Default Caching of the public Directory

In Next.js 16, files served from the `public` directory receive the following default Cache-Control policy:

```http
Cache-Control: public, max-age=0
```

The resource is eligible for caching, but its freshness lifetime is zero.

This means that a stored response is immediately considered stale.

Under normal caching behaviour, subsequent requests may require validation before the cached resource is reused.

Next.js uses this conservative policy because files in the public directory may change without changing their URLs.

Consider the following resource:

`/images/corporate-logo.png`

A future deployment might replace the logo while retaining the same filename.

If the browser had cached the previous logo for one year, users could continue seeing the outdated resource.

The default policy avoids assuming that developer-managed public assets are immutable.

This does not mean that public assets can never use longer caching policies.

A more aggressive policy can be appropriate when the application's asset versioning strategy guarantees that the resource will not change under the same URL.

The policy must be configured and verified in the actual deployment environment.

Older Next.js documentation may describe different public asset caching behaviour. The policy discussed here corresponds to the current Next.js 16 documentation.

## 13. Immutable Assets

An immutable asset is a resource that remains unchanged for the lifetime associated with its URL and caching policy.

For example:

```text
/images/corporate-logo.v1.png
```

If this URL always identifies the original logo, caches can retain the resource for an extended period.

When the organisation introduces a new logo, the application references a new URL:

```text
/images/corporate-logo.v2.png
```

The original resource is not overwritten under its existing URL.

Because each version has a separate identity, both versions can be cached independently.

Next.js applies long-lived caching to truly immutable build-generated resources, using a policy such as:

```http
Cache-Control: public, max-age=31536000, immutable
```

The value 31,536,000 represents 365 days.

Next.js can safely apply this policy to content-hashed assets because modifications produce different resource identities.

The framework protects the Cache-Control policy of its truly immutable assets from being overridden through ordinary header configuration.

An immutable resource strategy depends on an important contract:

Never change the content served under an existing immutable URL.

Violating this contract can cause different users to receive different representations of what is supposed to be the same resource.

## 14. Content Hashing

Content hashing is a technique used to generate an identifier from the contents of a resource.

Consider a JavaScript bundle.

When the application is built, the bundler can calculate a hash associated with the generated file.

The filename may contain that hash.

For example:

```text
checkout.a1b2c3.js
```

If the source code changes and the generated bundle changes, its content hash will normally change.

A subsequent build may generate:

```text
checkout.d4e5f6.js
```

The filenames above are illustrative rather than actual Next.js build output.

The process can be represented as:

```text
Original Resource
       |
       v
Generate Content Hash
       |
       v
checkout.a1b2c3.js


Modified Resource
       |
       v
Generate New Content Hash
       |
       v
checkout.d4e5f6.js
```

The browser treats these filenames as different resources.

The previously cached bundle does not need to be explicitly removed before the new bundle can be requested.

Next.js uses build-generated resource identities to support efficient caching of immutable assets.

Content hashing also reduces the risk of mixing incompatible resource versions.

However, deployments must ensure that resources referenced by existing application documents remain available for as long as they may still be requested.

## 15. Cache Busting

Cache busting is the practice of changing a resource URL when its content changes.

Its objective is to prevent a browser from incorrectly reusing an outdated cached representation.

There are several approaches.

### Filename Versioning

```text
/documents/product-guide.v1.pdf
/documents/product-guide.v2.pdf
```

Each version receives a different filename.

This approach is easy to understand and useful for manually managed documents.

### Content-Based Versioning

```text
/images/hero.a1b2c3.webp
/images/hero.d4e5f6.webp
```

A content-derived identifier becomes part of the filename.

This approach can be automated through build or publishing pipelines.

### Query Parameter Versioning

```text
/images/logo.png?v=1
/images/logo.png?v=2
```

The version parameter changes the resource URL.

Although this approach can work, its effectiveness depends on how intermediate caching infrastructure handles query parameters.

Filename-based versioning is often easier to reason about when distributing immutable resources through different caching layers.

The essential principle is that a new resource representation must have a distinct cache identity.

Simply changing the resource contents while keeping the same immutable URL does not provide reliable cache busting.

## 16. Content Delivery Networks

A Content Delivery Network, commonly abbreviated as CDN, distributes resources through geographically dispersed infrastructure.

Without a CDN, users may need to retrieve resources directly from a central origin server.

For example, an application hosted in North America may serve customers located in South America, Europe and Asia.

Geographical distance and network conditions can increase response times.

A CDN can store or retrieve resources at locations closer to users.

```text
                  Origin Server
                        |
         +--------------+--------------+
         |              |              |
         v              v              v
   South American   European CDN    Asian CDN
     CDN Edge          Edge           Edge
         |              |              |
         v              v              v
       Users          Users          Users
```

When an edge location already contains a fresh cached resource, it can serve that resource without retrieving it from the origin again.

This is commonly described as a cache hit.

When the resource is unavailable or requires retrieval, the CDN may contact the origin server.

This is commonly described as a cache miss.

CDNs can provide:

- Lower network latency.
- Reduced origin server traffic.
- Improved resource delivery scalability.
- Increased resilience against traffic peaks.

However, a CDN does not automatically guarantee correct cache behaviour.

Cache policies, resource versioning and deployment consistency remain important.

## 17. Browser Cache and CDN Cache

Browser caches and CDN caches operate at different levels.

A browser cache stores resources for a particular client.

A CDN cache can reuse permitted responses across multiple clients.

```text
Browser
   |
   v
Browser Cache
   |
   v
CDN Cache
   |
   v
Origin Server
```

Suppose the following policy is returned:

```http
Cache-Control: public, max-age=300, s-maxage=3600
```

The browser can treat the response as fresh for five minutes.

A compatible shared cache, such as a CDN, can treat it as fresh for one hour.

This makes it possible to define different freshness requirements for different caching layers.

However, a longer CDN freshness lifetime also means that changes at the origin may not become visible immediately.

Applications must balance delivery efficiency against resource freshness requirements.

HTTP asset caching is distinct from the Next.js data and rendering caches studied in previous collections.

They operate at different layers and should not be treated as interchangeable mechanisms.

## 18. The assetPrefix Configuration

Next.js provides an `assetPrefix` configuration option for changing the location from which certain generated static assets are requested.

For example, an application may be hosted at:

`https://bank.example.com`

While its generated JavaScript and CSS resources are delivered through:

`https://cdn.example.com`

Without a custom prefix, a generated resource may be requested from:

```text
https://bank.example.com/_next/static/chunks/example.js
```

With an appropriate asset prefix, the resource may be requested from:

```text
https://cdn.example.com/_next/static/chunks/example.js
```

The filename is illustrative.

The application itself remains hosted at its original domain.

Only the relevant generated asset references use the configured asset prefix.

### Important Behaviour

The `assetPrefix` option does not automatically rewrite URLs for files inside the `public` directory.

For example:

`/images/corporate-logo.png`

will not automatically become:

`https://cdn.example.com/images/corporate-logo.png`

Public asset URLs require a separate delivery strategy, such as a manually configured CDN URL.

Additionally, configuring `assetPrefix` does not automatically upload generated resources to a CDN.

The deployment process must make the necessary generated static files available at the configured destination.

Only the intended static build resources should be publicly distributed.

Server bundles, application internals and private configuration must not be uploaded indiscriminately.

## 19. The basePath Configuration

The `basePath` option solves a different problem.

It allows a Next.js application to be deployed under a subpath of a domain.

For example:

```text
https://company.example.com/banking
```

Instead of:

```text
https://company.example.com
```

The configured base path could be:

`/banking`

Application navigation can then use that deployment prefix.

Next.js routing mechanisms such as `next/link` apply the configured base path automatically to supported internal navigation.

However, manually constructed resource URLs require appropriate handling.

For example, a public asset located at:

`public/images/corporate-logo.png`

may need to be referenced as:

`/banking/images/corporate-logo.png`

The `next/image` component also requires the base path to be included when using an applicable public image URL.

The base path is determined during the build process.

Changing it requires rebuilding the application.

### assetPrefix vs basePath

| Aspect | assetPrefix | basePath |
|---|---|---|
| Main purpose | Generated asset delivery | Application deployment under a subpath |
| Example | `https://cdn.example.com` | `/banking` |
| Application routing | Does not redefine the application mount path | Changes the application mount path |
| Public asset URLs | Not automatically rewritten | Must account for the deployment prefix where applicable |
| Typical use | CDN integration | Multiple applications under one domain |

Choosing the correct mechanism depends on the architectural problem being solved.

## 20. External Asset Storage

The public directory is suitable for static resources that belong to the application's deployment.

However, not every resource should be included directly within the application repository.

Consider an e-commerce platform that supports thousands of product images uploaded by merchants.

Storing these images in the application's source repository would create several problems:

- Increasing repository size.
- Larger deployment artefacts.
- Difficulty updating resources independently.
- Unnecessary application deployments.
- Storage management complexity.

A more appropriate architecture may use external object storage.

Examples include:

- Amazon S3.
- Google Cloud Storage.
- Azure Blob Storage.
- Other compatible object storage services.

The general architecture can be represented as:

```text
Next.js Application
       |
       v
Asset Metadata
       |
       v
External Object Storage
       |
       v
CDN
       |
       v
User's Browser
```

The application can store or retrieve references to the resources rather than embedding every file in its source repository.

External storage allows assets to be managed independently from the application deployment lifecycle.

The public directory should not be treated as a persistent runtime upload directory.

Depending on the deployment environment, the application filesystem may be read-only, temporary or isolated between server instances.

Persistent object storage is generally more appropriate for user-generated content and files that must survive restarts and deployments.

## 21. Public and Private Assets

Not all downloadable files should be publicly accessible.

Consider a digital banking platform.

It may provide two different categories of PDF documents.

### Public Documents

Examples include:

- Product brochures.
- General banking guides.
- Public fee schedules.
- Terms and conditions.

These documents can be stored in the public directory when unrestricted access is appropriate.

### Private Documents

Examples include:

- Customer account statements.
- Personal transaction histories.
- Private identification documents.
- Confidential financial reports.

These documents should not be placed inside the public directory.

A file does not become private merely because its URL is difficult to guess or because the application does not display a link to it.

A private resource should be delivered through an appropriate access-controlled mechanism.

```text
Authenticated Customer
          |
          v
Protected Server Endpoint
          |
          v
Authentication
          |
          v
Document Authorization
          |
          v
Private Storage
          |
          v
Authorized Document Response
```

The server must verify that the authenticated customer is authorised to access the requested resource.

Authentication alone is not sufficient.

An authenticated customer must not automatically gain access to every other customer's documents.

Private object storage and carefully scoped temporary signed URLs may also be used where appropriate.

Caching policies must reflect the sensitivity of the resource.

For highly sensitive documents, a response policy such as the following may be appropriate:

```http
Cache-Control: private, no-store
```

This instructs HTTP caches not to store the response.

However, cache directives do not replace access control, and they cannot prevent an authorised recipient from saving a downloaded file.

## 22. Asset Management Architecture

A maintainable application should organise resources according to their purpose and lifecycle.

For example:

```text
Application Assets
        |
        +-- Public Application Resources
        |       |
        |       +-- Logos
        |       +-- Icons
        |       +-- Public Documents
        |
        +-- Build-Generated Resources
        |       |
        |       +-- JavaScript Chunks
        |       +-- CSS
        |       +-- Imported Media
        |
        +-- External Public Content
        |       |
        |       +-- Product Images
        |       +-- Marketing Videos
        |
        +-- Private Customer Content
                |
                +-- Account Statements
                +-- Personal Documents
```

Each category has different operational requirements.

Public application resources can participate in ordinary application deployments.

Build-generated resources are managed by the framework.

External content can be managed independently through storage infrastructure.

Private content requires appropriate authentication, authorization and delivery controls.

Centralising resource names and URL construction can help avoid duplicated strings throughout the application.

However, a small application may not require an elaborate asset management abstraction.

The architecture should remain proportional to resource volume, deployment requirements and security considerations.

## 23. Performance Considerations

Static assets contribute significantly to application loading behaviour.

An effective resource management strategy should consider:

- Resource size.
- Compression.
- Appropriate image formats.
- Browser caching.
- CDN caching.
- Resource versioning.
- Network conditions.
- Resource loading priority.

For example, distributing a very large image through a CDN may reduce network latency but does not eliminate the cost of transferring and decoding that image.

Optimisation techniques work together.

Image optimisation reduces resource size.

Lazy loading can defer non-critical resources.

Font optimisation improves font loading behaviour.

Caching reduces unnecessary repeated transfers.

CDNs improve geographic delivery.

These mechanisms complement the optimisation techniques studied in previous collections.

## 24. Manual Next.js Integration

The accompanying `examples.ts` file demonstrates asset organisation, URL construction, versioning and caching policy selection.

It also contains illustrative Next.js configuration examples.

These examples do not create or modify a real Next.js application.

To integrate the examples manually into an existing application:

- Place actual public resources inside the application's root `public` directory.
- Adapt the asset paths to match the files that exist in that application.
- Use the appropriate base path when deploying under a subdirectory.
- Configure external asset delivery only when a suitable CDN or storage service exists.
- Apply long-lived caching only to resources with reliable immutable versioning.
- Keep private files outside the public directory.

Actual response headers can be inspected through the browser's Network panel.

Developers should verify the effective response headers rather than assuming that the intended caching policy has been applied.

Hosting platforms, proxies and CDNs may influence the final response behaviour.

No additional dependencies are required for the educational examples.

## 25. Advantages and Limitations

### Advantages

- Efficient delivery of reusable resources.
- Reduced application server processing.
- Improved performance through caching.
- Support for geographically distributed delivery.
- Simplified access to public application files.
- Independent scaling of externally stored assets.

### Limitations

- Incorrect caching policies can expose outdated content.
- Static public directories are unsuitable for private information.
- Large resources can still negatively affect performance.
- CDN integration introduces deployment and caching responsibilities.
- Immutable assets require reliable version management.
- Deployment-local storage may not provide persistent file storage.

## 26. Summary

Static assets are resources that can be delivered without generating their content independently for every request.

Next.js provides the public directory for developer-managed public files and generates additional static resources during compilation.

These categories have different lifecycle and caching characteristics.

HTTP caching, content hashing and cache busting enable efficient resource reuse while reducing the risk of outdated content.

CDNs improve resource distribution, while external object storage provides an independent lifecycle for large collections of files and user-generated content.

The `assetPrefix` and `basePath` configuration options address different deployment concerns.

An effective static asset architecture combines efficient resource delivery, reliable versioning, appropriate caching policies and strict separation between public and private content.