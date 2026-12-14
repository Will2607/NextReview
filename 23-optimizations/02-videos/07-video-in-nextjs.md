# Video in Next.js

Next.js 16 with the App Router can render video markup, fetch the metadata that describes a video, and decide which parts of the interface must run on the client. It does not provide a built-in `next/video` component equivalent to `next/image`. Video-specific processing usually belongs to specialized infrastructure or external tools.

This chapter explains how native elements, embeds, and players fit Server Components, Client Components, Suspense, and caching. It does not create routes or change application configuration.

## What Next.js integrates

A Next.js page can render a native `video` element, an iframe embed, a local public asset path, or a remote multimedia URL. The browser then loads and plays the media. Server-side rendering can include the markup in the HTML response. Static rendering can include the same markup when the page does not depend on request-time data. Dynamic rendering can include markup that depends on the request, such as an authorized media URL.

Hydration attaches client behavior to markup that was rendered on the server. Native controls do not need hydration to work. Custom controls, click-to-load behavior, and HLS.js do.

Data fetching can retrieve a title, a description, a poster path, and a media URL. Fetching that metadata is not the same operation as downloading the video.

## Server Components

A Server Component can:

- Retrieve video metadata.
- Retrieve content management information.
- Resolve authorized multimedia URLs.
- Render native video markup.
- Render embedded iframe markup.
- Pass serializable multimedia metadata to Client Components.

Native video controls can function without React client-side state. The browser supplies play, pause, seeking, and volume when `controls` is present.

Rendering video markup in a Server Component does not mean that the server performs the actual video playback. The browser remains responsible for multimedia loading, decoding, and playback. The server may decide which URL is safe to expose. It does not decode frames for the visitor.

## Client Components

A Client Component is required for:

- Programmatic playback.
- Player event handlers.
- Custom controls.
- Interactive playback state.
- Click-to-load embedding.
- HLS.js integration.
- Browser API access.
- Player lifecycle management.

An unnecessary client boundary has an architectural cost. The component and its imports become part of the client bundle, and the surrounding tree may hydrate more than the interaction requires. Only the interactive player should become a Client Component when the surrounding content can remain server-rendered. A destination page can keep its heading, description, and transcript on the server, and pass the media URL to a small client player only when that player needs browser APIs.

## Suspense

Suspense can show a fallback while a Server Component retrieves video metadata or a multimedia URL.

```text
Next.js page rendering
    |
    v
Suspense boundary
    |
    +-- Metadata pending --> Render fallback
    |
    +-- Metadata resolved
            |
            v
        Render video markup
            |
            v
        Browser requests multimedia data
            |
            v
        Buffering and playback
```

The boundary waits for the metadata work that suspends the child. After that work resolves, React renders the video markup. The browser may then request the poster and, depending on preload and user action, the media.

Suspense does not automatically wait for video download completion, browser metadata loading, buffering completion, HLS segment retrieval, or video playback readiness.

These states are different:

- A **Suspense fallback** represents pending server or component data, such as unresolved video metadata.
- A **video poster** is the still image shown by the media element before playback provides a frame.
- A **buffering indicator** represents a player that has started loading or has paused to wait for media data. It depends on browser or player state.
- An **error state** represents a failed metadata request or a failed media load. Playback errors happen in the browser and need their own handling.

Browser events or player state are necessary to represent actual playback readiness. `canplay`, `waiting`, and `error` describe media behavior. They are not Suspense states.

The following example is educational. It uses a typed metadata object and does not request a remote service.

```tsx
import { Suspense } from "react";

type DestinationVideoMetadata = {
  title: string;
  src: string;
  poster: string;
};

async function readIllustrativeMetadata(): Promise<DestinationVideoMetadata> {
  // A real integration would read a CMS or a database here.
  // This function returns local illustrative metadata and performs no network request.
  return {
    title: "Lisbon destination presentation",
    src: "/videos/lisbon-destination.mp4",
    poster: "/images/posters/lisbon-destination.jpg",
  };
}

async function DestinationVideo() {
  const metadata = await readIllustrativeMetadata();

  return (
    <video
      controls
      playsInline
      preload="none"
      poster={metadata.poster}
      width={1280}
      height={720}
      aria-label={metadata.title}
    >
      <source src={metadata.src} type="video/mp4" />
      The destination presentation is unavailable.
    </video>
  );
}

export function DestinationVideoSection() {
  return (
    <Suspense fallback={<p>Loading destination video information.</p>}>
      <DestinationVideo />
    </Suspense>
  );
}
```

If a real integration fetched metadata from an external endpoint, that request would need a documented URL, authorization where required, and error handling for a failed response. This example does not perform that request.

The metadata function resolves without an artificial delay. A fallback is not guaranteed to be visible when data resolves immediately. The example illustrates rendering responsibilities. It does not prove streaming behavior through execution.

## Data fetching and caching

Video metadata retrieval follows the data-fetching rules already studied for Next.js. Metadata can be cached when it is stable. Page output can be cached separately. Neither cache is the video file.

These mechanisms have different responsibilities:

- **Cached multimedia metadata** stores titles, paths, and durations used to render the page.
- **Cached page output** stores rendered HTML or component output.
- **Browser video caching** stores media responses according to HTTP cache headers and browser policy.
- **CDN media caching** stores media responses near viewers.
- **Cached streaming manifests** store playlist responses, which may need shorter lifetimes for live playback.
- **Cached multimedia segments** store segment responses used during playback.

The Next.js Data Cache does not automatically cache multimedia segment requests. Those requests are made by the browser or the player to the media host. Retrieving a manifest URL is different from downloading and caching the video content. The application may cache the string that names the manifest. The segments are cached, if at all, by the media delivery path.

Frequently changing metadata should not be cached as if it were permanent. An expiring signed URL must not be stored longer than its authorization window. Updated video content should use a new versioned URL when caches would otherwise keep the previous file. Authorization requirements mean a private URL may be generated per request and must not be placed in a shared cache that other visitors can read.

## Managed video infrastructure

These technologies are not interchangeable.

**Vercel Blob** is object storage. It can hold uploaded files and expose URLs. It does not, by itself, encode a video or create adaptive representations.

**Mux** is a managed video platform. Its documentation describes video ingestion, processing, and delivery. It is an external service, not a Next.js feature.

**Cloudinary** provides media services that include video processing and delivery. It is an external service. Capabilities should be confirmed against current Cloudinary documentation before a product depends on a specific transformation.

**Next Video** is an external library, documented at https://next-video.dev/. It is not a built-in Next.js component. Its published description includes moving local videos out of the repository, preparing streaming representations, and integrating with a provider. The default provider named by that project is Mux. Using it would require installation and configuration in a real application. This collection does not install it.

The distinction to keep is:

- Binary object storage keeps files.
- Video processing changes or inspects media.
- Video transcoding creates other encoded representations.
- Adaptive streaming delivers among prepared representations.
- Video delivery serves the resulting files or segments.
- Player integration presents playback in the application.
- Analytics observe playback, if the product chooses to collect those events.

## Static export and deployment

A static export can still render a `video` element and reference browser-accessible video URLs. The files must be available from the static output or from another host the browser can reach. Server-side features that require a runtime, such as generating a signed URL during a request, are not available in a purely static export.

Self-hosted Next.js deployments can serve public files and can run server code that resolves metadata. Managed Next.js hosting can do the same within that platform's limits. External object storage and CDN-backed delivery keep large media off the application server.

Serverless request handlers are generally not the default architecture for proxying every large multimedia request. A proxy would carry the bandwidth, hold the request open for the duration of the transfer, use memory for the response path, and would need to implement range support, caching, and concurrent playback correctly. A media origin or CDN is designed for those responsibilities. A proxy can still be justified for authorization or for hiding an origin, but that is a deliberate design, not the default way to serve every video.

## Advantages and limitations

Next.js is a good place to compose metadata, markup, and access control. It is not a media encoder. The limitation of the examples is that they illustrate structure. They do not include the media files or the hosting configuration a running application would need.

## Architectural implications

Keep media bytes on a delivery path designed for them. Keep metadata and authorization in the application. Keep playback in the browser. Add a Client Component only where interaction or a player library requires it. Use Suspense for pending metadata, and use media events for pending playback.
