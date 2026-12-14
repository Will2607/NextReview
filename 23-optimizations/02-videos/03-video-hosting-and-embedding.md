# Video hosting and embedding

Hosting architecture decides where video bytes live, which system delivers them, and how much of the player belongs to the application. A destination presentation can be a file in the application, an object in storage, a CDN resource, or a third-party embed. Those choices change deployment size, caching, privacy, and the work the browser performs before playback.

This chapter compares those models for an airline multimedia platform. It does not provision storage, create accounts, or claim that any illustrative URL is an operational service.

## Hosting models

- **Local public assets** are files deployed with the application and served from its public directory.
- **Application-hosted videos** are files the application origin serves, whether they came from the public directory or from application storage.
- **Object storage** keeps large binary resources independently of application deployments.
- **Content delivery networks** cache and serve media closer to viewers, usually in front of an origin or object store.
- **External video hosting platforms** store the media and provide an embeddable player.
- **Managed video infrastructure** can store, process, and deliver video, and sometimes supply a player.
- **Content management systems** store editorial metadata and references to media that another system actually hosts.
- **Embedded third-party players** render another origin's player inside an iframe.

A CMS record is not the video. It may contain a title, a poster path, a caption path, and a media URL. The browser still has to request the media from the system that stores it.

## Local and self-hosted videos

A file placed at `public/videos/airline-safety.mp4` is exposed to the browser as `/videos/airline-safety.mp4`. The `public` prefix is a project location. It is not part of the browser-facing URL. This collection does not create or download that file. The path is illustrative.

Static asset deployment copies those files with the application. The server should send a correct content type, such as `video/mp4` for an MP4 file. An incorrect type can prevent playback even when the bytes are valid.

HTTP caching decides whether a later visit can reuse the file. Next.js serves public files with `Cache-Control: public, max-age=0` by default, which means the browser may revalidate rather than treat the file as immutable. A video URL that includes a content version can be cached more aggressively by a CDN or by custom headers, if the deployment is configured to do so. This collection does not change that configuration.

`Content-Length` tells the client the size of the response body. For a full response, that is the file size. For a partial response, it is the size of the returned range.

Range requests let the browser ask for part of the file. The server answers with a partial response when it supports ranges. Progressive playback and seeking depend on that behavior for ordinary video files. Chapter 6 explains the headers.

Storing many large video files inside an application repository has architectural and operational disadvantages. The repository grows, clones slow down, deployment artifacts become large, and every media update is coupled to an application release. Local files remain reasonable for a small number of short, stable clips during development or for a tightly controlled internal tool. They are a poor default for a catalog of destination and promotional videos.

## Object storage

Object storage keeps files as objects addressed by keys, independent of the application process. Large binary resources can then be stored and replaced without rebuilding the application. Amazon S3, Vercel Blob, and equivalent services are examples of this model.

A public object can be requested by anyone who has the URL, subject to the store's access rules. A private object requires authorization, often through a signed URL that expires. Stable asset identifiers help the application refer to media without depending on a temporary upload name. Versioned media URLs let a new encode receive a new URL, so caches do not keep serving the previous file under an unchanged address.

Object storage is commonly placed behind a CDN. The store remains the durable origin. The CDN caches responses near viewers and can reduce repeated origin traffic.

Object storage provides asset storage. It does not inherently provide a complete adaptive video streaming pipeline. Uploading an MP4 to object storage does not create multiple renditions, manifests, or segment packages. Those steps belong to an encoder, a packager, or a managed video service. Treating a bucket as a streaming platform hides that missing work.

## Third-party embedding

An `iframe` embeds another document. A YouTube or Vimeo player is a separate document with its own scripts, network requests, and storage behavior. Cross-origin isolation means the embedding page cannot freely inspect that document. The embed is controlled through the URL, iframe attributes, and, when needed, the provider's player API.

An iframe needs a `title` that describes the embedded content. Fullscreen support requires the iframe to be allowed to enter fullscreen, through `allowFullScreen` and, where used, a fullscreen permission in the `allow` attribute. Permissions Policy can restrict features such as autoplay, fullscreen, and picture-in-picture for the framed document. Referrer Policy controls how much of the embedding page URL is sent with requests made by the iframe.

Native iframe lazy loading, `loading="lazy"`, lets the browser defer creating the embedded document until it is near the viewport. That is different from never creating the iframe until the user asks for the video.

YouTube, Vimeo, and other managed platforms do not all behave identically. An external player can introduce additional JavaScript downloads, network requests, tracking behavior, cookies or other storage, main-thread work, and privacy considerations. The amount of that work depends on the provider, the embed mode, and whether the player is created immediately.

Loading an iframe immediately starts those requests when the page renders the embed. Using `loading="lazy"` can postpone them until the iframe approaches the viewport. Deferring iframe creation until user interaction avoids the third-party player entirely until that interaction happens.

## The facade pattern

A facade replaces an initially expensive embedded player with a lightweight poster and a native button. The page shows the destination title and a local or trusted poster. After the user activates the button, the application creates the actual iframe.

`loading="lazy"` and click-to-load embedding are different mechanisms. Lazy loading still places an iframe in the document and lets the browser decide when to load it. Click-to-load does not create the iframe until activation. A facade can therefore avoid third-party player requests for visitors who never start the video.

Privacy-enhanced embedding modes can reduce some storage behavior associated with a standard embed. They do not automatically eliminate tracking or remove all consent obligations. Creating the iframe after a click also does not, by itself, constitute legally valid consent. Consent requirements depend on the product, the provider, and the applicable rules. This chapter does not make a jurisdiction-specific legal determination.

## Architectural comparison

**Self-hosted video** keeps implementation simple when the catalog is small and the files are short. The application team owns storage, content types, range support, and cache headers. Privacy stays closer to the application's own origin. Customization is high because the page owns the `video` element. Performance depends on file size and loading strategy. Accessibility can use native controls and local caption files. Operational scalability is limited by artifact size and by the origin's ability to serve large files.

**Object storage with a CDN** separates media from application deployments. Infrastructure ownership moves to the storage and delivery configuration. Privacy can remain first-party if the media origin is controlled by the organization. Customization remains high for native playback. Performance can improve when the CDN caches media and supports range requests. Accessibility remains the application's responsibility. Operational scalability is better suited to a growing catalog, provided cache invalidation and versioned URLs are planned.

**YouTube or Vimeo embedding** reduces hosting work. The platform owns storage and much of the delivery path. Privacy is weaker because the player is a third party, unless the product accepts that trade-off and handles the resulting obligations. Customization is limited by the provider's player. Performance can suffer from extra scripts and requests, especially if many embeds load immediately. Accessibility depends partly on the provider's player and on the captions the uploader supplied. Operational scalability is high for public marketing videos that the organization is willing to host on that platform.

**Managed video streaming services** can encode, package, and deliver adaptive streams. Implementation complexity is lower than building that pipeline, and higher than a single native file. Infrastructure ownership is shared with the provider. Privacy depends on the provider and on whether playback stays on a controlled player. Customization varies. Performance can benefit from adaptive delivery. Accessibility still requires captions, transcripts, and an operable player. Operational scalability is the usual reason to choose this model for a large or frequently updated catalog.

Provider pricing is outside this comparison. Cost depends on the account, the region, and the traffic, and this lesson does not invent those figures.

## Advantages and limitations

Choosing a hosting model early prevents the frontend from compensating for the wrong delivery system. A facade can reduce the cost of an embed. It cannot make a third-party player first-party. Object storage can remove large files from the repository. It cannot, by itself, adapt quality to the network.

## Architectural implications

The hosting decision determines which origins the browser will contact, which cache owns the media, and which team can replace a file. The player decision comes after that. A native element is appropriate when the application controls the file and one or two progressive representations are enough. An embed is appropriate when the media already lives on an external platform and the privacy cost is accepted. Adaptive streaming is appropriate when one file cannot serve the range of networks and screens the audience uses.
