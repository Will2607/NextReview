# Video integration and optimization

Video integration is the work of delivering moving images and sound so that a browser can discover, buffer, decode, and play them without blocking the rest of the application. Optimization is not a single attribute on a `video` element. It covers source production, encoding, storage, distribution, loading, playback, accessibility, security, and the ability to observe what actually happened.

This collection studies those responsibilities for **Next.js 16**, **React 19**, the App Router, and modern browsers. It is educational. It does not create a Next.js application, does not download or generate multimedia files, and does not claim that any example was compiled, played, or measured.

Next.js does not provide a built-in video optimization service equivalent to the Image Optimization API used by `next/image`. Next.js can render video markup, fetch serializable metadata, and stream application UI. It does not automatically encode, transcode, or generate adaptive streaming representations.

## Learning objectives

After working through this collection you should be able to:

- Explain frames, resolution, frame rate, bitrate, containers, and codecs as separate parts of a multimedia file.
- Describe how a browser selects a source, loads metadata, buffers, decodes, and plays a video.
- Choose among self-hosted files, object storage, a CDN, an embedded player, and a managed streaming service.
- Explain why a container MIME type does not prove that the browser can decode the streams inside it.
- Select loading behavior for a landing-page video, a destination card, and an optional presentation.
- Distinguish progressive download, HTTP range requests, and adaptive bitrate streaming.
- Explain why React and Next.js streaming are not the same mechanism as video streaming.
- Place native playback in a Server Component and move only interactive players to Client Components.
- Add captions, a transcript, and security controls without treating hidden controls as content protection.

## Prerequisites

You should already understand:

- React components, Server Components, Client Components, and Suspense.
- Next.js rendering, data fetching, and the difference between data caches, route caches, and browser caches.
- The Images collection: intrinsic dimensions, posters as images, LCP, CLS, and why CSS size does not reduce transferred bytes.
- Basic HTTP concepts: status codes, caching headers, and cross-origin requests.

## Recommended reading order

1. `01-video-fundamentals.md` — frames, bitrate, encoding, and the processing pipeline.
2. `02-native-video-element.md` — the media element, sources, tracks, and playback lifecycle.
3. `03-video-hosting-and-embedding.md` — public files, object storage, CDNs, and third-party players.
4. `04-video-formats-and-codecs.md` — containers, codecs, and conceptual FFmpeg preparation.
5. `05-loading-and-performance.md` — preload, posters, lazy loading, autoplay, and Core Web Vitals.
6. `06-video-streaming.md` — progressive download, range requests, HLS, MPEG-DASH, and HLS.js.
7. `07-video-in-nextjs.md` — App Router rendering, Suspense, and managed video infrastructure.
8. `08-accessibility-and-security.md` — captions, transcripts, privacy, CORS, and CSP.
9. `09-architecture-and-best-practices.md` — ownership, anti-patterns, and airline decisions.
10. `examples/` — read each file beside the chapter that explains it.

## Collection structure

```text
23-optimizations/02-videos/
├── README.md
├── 01-video-fundamentals.md
├── 02-native-video-element.md
├── 03-video-hosting-and-embedding.md
├── 04-video-formats-and-codecs.md
├── 05-loading-and-performance.md
├── 06-video-streaming.md
├── 07-video-in-nextjs.md
├── 08-accessibility-and-security.md
├── 09-architecture-and-best-practices.md
└── examples/
    ├── fundamentals/NativeVideo.tsx
    ├── self-hosted/AirlineSafetyVideo.tsx
    ├── external-videos/YouTubeEmbed.tsx
    ├── external-videos/LazyVideoEmbed.tsx
    ├── loading-strategies/HeroVideo.tsx
    ├── loading-strategies/VideoWithPoster.tsx
    ├── streaming/AdaptiveVideoPlayer.tsx
    ├── nextjs-integration/VideoServerComponent.tsx
    ├── nextjs-integration/VideoSuspenseBoundary.tsx
    ├── accessibility/AccessibleVideo.tsx
    ├── accessibility/captions.en.vtt
    └── components/DestinationVideoCard.tsx
```

## Overview of practical examples

| Example | Role |
| --- | --- |
| `examples/fundamentals/NativeVideo.tsx` | Presentational native video with optional alternate source and fallback text. |
| `examples/self-hosted/AirlineSafetyVideo.tsx` | Fictional passenger-information video using illustrative public paths. |
| `examples/external-videos/YouTubeEmbed.tsx` | Typed YouTube iframe built from a validated video identifier. |
| `examples/external-videos/LazyVideoEmbed.tsx` | Click-to-load facade that creates the iframe only after activation. |
| `examples/loading-strategies/HeroVideo.tsx` | Landing-page video with stable layout and user-initiated playback. |
| `examples/loading-strategies/VideoWithPoster.tsx` | Optional video using `preload="none"` and a separate poster. |
| `examples/streaming/AdaptiveVideoPlayer.tsx` | Native-first HLS player with HLS.js fallback and cleanup. |
| `examples/nextjs-integration/VideoServerComponent.tsx` | Server Component that resolves illustrative metadata and renders playback markup. |
| `examples/nextjs-integration/VideoSuspenseBoundary.tsx` | Suspense boundary around metadata resolution, not around buffering. |
| `examples/accessibility/AccessibleVideo.tsx` | Captions, transcript, and native controls. |
| `examples/accessibility/captions.en.vtt` | Illustrative English WebVTT file. |
| `examples/components/DestinationVideoCard.tsx` | Destination card that keeps presentation separate from business data. |

These files are educational reference implementations. Illustrative paths and hostnames are not assumed to exist, and example endpoints are not operational streaming services.

## Independent responsibilities

Multimedia optimization involves several responsibilities that can succeed or fail independently:

- **Source acquisition.** Recording or receiving the original promotional, destination, or cabin presentation.
- **Encoding.** Compressing pictures and audio into codec streams.
- **Transcoding.** Converting an already encoded source into another representation.
- **Compression.** Reducing bytes while keeping the required visual and audible quality.
- **Storage.** Keeping originals and derived files outside or inside the application, with a clear owner.
- **Distribution.** Serving files or segments through an origin, object storage, or a CDN.
- **Resource loading.** Deciding when the browser discovers and requests the poster, file, manifest, or embed.
- **Buffering.** Holding enough decoded or encoded data to continue playback.
- **Decoding.** Turning compressed streams into frames and audio samples on the device.
- **Playback.** Presenting those frames under user or browser control.
- **Accessibility.** Captions, transcripts, descriptions, and operable controls.
- **Security.** Origins, CORS, content policy, authorization, and signed URLs.
- **Observability.** Startup time, rebuffering, errors, and selected representations.

Using a `video` element, an iframe, or a streaming library does not complete those responsibilities by itself.

## Browser multimedia APIs

The browser owns playback. `HTMLMediaElement` and `HTMLVideoElement` expose readiness, time, buffering, and events. Media Source Extensions let a script append compatible segments. WebVTT supplies timed text. These APIs run in the browser after markup or a client player has been created. A Server Component can render the element. It cannot play the video on the server.

## Next.js rendering

Server Components can fetch serializable metadata and render native markup. Client Components are required for event handlers, programmatic `play()`, custom controls, click-to-load embeds, and HLS.js lifecycle management. Suspense can wait for metadata. It does not wait for the browser to buffer a video. Next.js streaming delivers application UI. Video streaming delivers media segments. A page can use both at once, and they remain different mechanisms.

## Core Web Vitals

A poster or a displayed video frame can become a Largest Contentful Paint candidate. A video without reserved dimensions can contribute to layout shift. A heavy third-party player can add main-thread work that affects responsiveness. Recommended thresholds remain **2.5 seconds or less** for LCP, **0.1 or less** for CLS, and **200 milliseconds or less** for INP, evaluated at the **75th percentile** of relevant visits. Playback startup and rebuffering are additional video-quality measures. They are not the same metrics.

## Relationship with the Images lesson

The Images collection explained intrinsic dimensions, candidate selection, posters as separate image resources, and the Image Optimization API. A `poster` attribute does not automatically use that API. A poster is an ordinary image request unless the application optimizes it separately, for example by preparing the file or by using a facade built with `next/image`. Video adds duration, audio, codecs, buffering, and often multiple representations. Those concerns do not exist for a still image.

## Official documentation references

The following sources were consulted for this collection:

- Next.js videos guide: https://nextjs.org/docs/app/guides/videos
- Next.js Server and Client Components: https://nextjs.org/docs/app/getting-started/server-and-client-components
- Next.js public folder: https://nextjs.org/docs/app/api-reference/file-conventions/public-folder
- Next.js static exports: https://nextjs.org/docs/app/guides/static-exports
- React Suspense: https://react.dev/reference/react/Suspense
- React `useEffect`: https://react.dev/reference/react/useEffect
- React `useRef`: https://react.dev/reference/react/useRef
- MDN `video`: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/video
- MDN autoplay: https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay
- MDN media formats: https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats
- MDN range requests: https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Range_requests
- MDN WebVTT: https://developer.mozilla.org/en-US/docs/Web/API/WebVTT_API
- MDN `getVideoPlaybackQuality`: https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/getVideoPlaybackQuality
- web.dev lazy-loading video: https://web.dev/articles/lazy-loading-video
- web.dev Web Vitals: https://web.dev/articles/vitals
- HLS.js v1 API: https://github.com/video-dev/hls.js/blob/master/docs/API.md
- YouTube player parameters: https://developers.google.com/youtube/player_parameters
- W3C media accessibility: https://www.w3.org/WAI/media/av/
- Next Video: https://next-video.dev/
- Vercel Blob: https://vercel.com/docs/vercel-blob

Additional pages listed in the lesson plan were used where they were reachable. Any source that was not successfully retrieved is identified in the chapter that would have depended on it, rather than treated as verified.

## Manual integration requirements

A study integration would typically:

1. Copy the relevant example into an existing Next.js application.
2. Place video, poster, and caption files at the documented public paths, or replace the illustrative paths with real assets.
3. Configure the server to send correct video and caption content types and, for progressive files, range responses.
4. Install `hls.js` only for the adaptive player, then supply a real hosted HLS manifest.
5. Allow the media, image, frame, and connection origins in Content Security Policy when those origins are actually used.
6. Synchronize `captions.en.vtt` with a real timeline before production use.

This collection does not perform that integration.

## Optional dependency

Only the adaptive player needs an extra package. The reference installation command, which is not executed here, is:

```bash
npm install hls.js
```

The HLS.js baseline used in the example is the documented v1 API: `Hls.isSupported()`, `new Hls()`, `loadSource()`, `attachMedia()`, `Hls.Events.ERROR`, and `destroy()`.

## Illustrative asset requirements

These files are **not created**. Paths describe what a later manual integration would supply.

| Asset | Expected location | Format or characteristic |
| --- | --- | --- |
| Airline information video | `public/videos/airline-information.mp4`, served as `/videos/airline-information.mp4` | MP4 container. A practical compatible combination is H.264 video and AAC audio. |
| Alternate information video | `public/videos/airline-information.webm` | WebM container. A practical combination is VP9 video and Opus audio. |
| Information poster | `public/images/posters/airline-information.jpg` | Still image matching the video aspect ratio, for example 1280 × 720. |
| Promotional hero video | `public/videos/coastal-route.mp4` | Progressive MP4 prepared for user-initiated playback. |
| Hero poster | `public/images/posters/coastal-route.jpg` | Separate image. It is not optimized by `next/image` through the `poster` attribute. |
| Destination video | `public/videos/lisbon-destination.mp4` | Short destination presentation. |
| Destination poster | `public/images/posters/lisbon-destination.jpg` | Card poster matching the 16:9 frame. |
| Caption file | Copied manually to `public/captions/captions.en.vtt` | WebVTT. The collection file is illustrative and is not synchronized to a real video. |
| HLS manifest | `https://media.example.com/hls/destination/master.m3u8` | Illustrative multivariant playlist on a reserved example host. Not an operational service. |
| HLS segments | Paths referenced by that playlist, such as `/hls/destination/720p/segment-0.ts` | Media segments produced by a packager. Not created here. |

Object storage, a CDN, or a managed video platform is optional infrastructure. It must be provisioned outside this collection if a real deployment needs it.
