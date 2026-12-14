# Loading and performance

A video affects page performance before anyone presses play. The browser must discover the element, decide whether to request metadata or media, possibly request a poster, reserve layout space, and later decode frames. Those steps compete with the resources that make the page useful, including the booking interface, fonts, and the largest visible image.

This chapter explains loading choices for airline pages. It does not report measured improvements.

## What video costs the page

**Resource discovery** is the moment the browser learns that a video, poster, manifest, or embed exists. Markup in the initial HTML is discovered early. A client-only player may discover the media later, after JavaScript runs.

**Network requests** then retrieve the poster, the media, caption files, and, for embeds, third-party documents and scripts. **Download scheduling** decides which of those requests start immediately and which wait.

**Multimedia metadata** includes duration, dimensions, and track information. Fetching metadata is cheaper than fetching the whole file, but it is still a request.

**Initial buffering** collects enough media to start playback. **Startup latency** is the time from the decision to play until the first frame is presented. **Video decoding** turns compressed data into frames and uses CPU, GPU, memory, and battery. **Browser rendering** then paints those frames. **Main-thread work** includes script execution, including third-party player code. **Memory usage** grows with buffered media and decoded frames. **Battery consumption** grows with decoding and with continuous playback. **Bandwidth consumption** grows with bitrate, duration, and the number of videos that load.

A page with several promotional videos can spend bandwidth on media the visitor never watches. That cost is avoidable when the videos are optional.

## Preload

`preload` is a hint about what the author thinks the browser should load before playback. The specification does not force the browser to follow it.

| Value | What it communicates | Appropriate use | Performance implication |
| --- | --- | --- | --- |
| `none` | The author does not expect the video to be needed immediately. | Optional, user-initiated videos. | Gives the browser the strongest hint not to load media data yet. |
| `metadata` | The author wants metadata, such as duration, without necessarily loading the whole file. | Videos that need duration or dimensions before play, when that information is worth a request. | Usually cheaper than loading media, still a network request. |
| `auto` | The author is willing to let the browser load media data before playback. | Rare on content pages, and only when early media loading is justified. | Can download substantial media that the visitor may never play. |

Browser-specific behavior means the same hint can produce different requests. Some browsers fetch a small initial range even when metadata is requested. The default value also differs by browser. The specification advises `metadata` as the default, and a page that cares about the behavior should set the value explicitly.

`preload` is a hint rather than a guarantee. Autoplay may override the practical effect of preload because playback requires multimedia data. If the browser is going to play the video, it must obtain enough data to do so, regardless of a `none` hint.

`preload="none"` can reduce initial multimedia loading. It does not necessarily defer downloading the poster image. The poster is a separate resource, and the browser may request it so the element has something to display.

## Poster images

The `poster` attribute names a still image shown before the video has a frame to display. It acts as a placeholder and as a thumbnail. It improves perceived performance because the visitor sees the subject of the video before media data arrives. It also gives the layout a visible surface while the video is idle.

The poster is a separate image resource. The video element's `poster` attribute does not automatically invoke the Next.js Image Optimization API. A poster should be prepared as an image: appropriate dimensions, a suitable format, and a file size that matches the displayed frame. That work belongs to the image pipeline studied in the previous collection.

A manually optimized poster is appropriate when the video element itself displays the poster. The file should match the aspect ratio of the video frame so the image is not stretched or cropped unexpectedly.

A separate `next/image` facade is appropriate when the poster is also a significant page image and the application wants responsive image selection, format negotiation, or the optimization pipeline. That facade is additional complexity. It should not be introduced for every small thumbnail. Image component properties must not be assigned to a native `video` element. `sizes`, `fill`, and `placeholder` belong to the image component, not to `video`.

Explicit `width` and `height`, or an equivalent reserved aspect ratio, keep the video box stable before the poster or the first frame arrives. That reservation limits layout shift.

## Lazy loading

Lazy loading defers multimedia work until the resource is likely to be needed.

Native iframe lazy loading uses `loading="lazy"` on the iframe. The browser can postpone the embedded document until the iframe is near the viewport. This is a supported pattern for iframes in current browsers, and it remains different from click-to-load.

Native video lazy loading is newer. MDN documents `loading="lazy"` on `video` as a way to defer the video and its poster until the element approaches the viewport. web.dev describes this support as starting to appear, and notes that browsers without the feature ignore the attribute. Support is therefore not universal. React 19 and TypeScript DOM typings may not accept `loading` on every video element type. The practical source files in this collection do not use that attribute. If a later application confirms both browser support and type compatibility, it can be considered as an optional enhancement. Unsupported browsers would ignore it, and the loading behavior would then follow `preload`.

`IntersectionObserver` can defer work until an element approaches the viewport when native lazy loading is unavailable or when the deferred work is an iframe creation or a script import. Conditional rendering can omit the video or the player until a parent decides it is needed. Click-to-load strategies wait for a user action.

Conditional iframe creation can prevent third-party player requests before user interaction. That is the facade described in the hosting chapter. It is the stronger deferral when the embed is optional.

## Autoplay

Browsers restrict autoplay because unexpected sound and unexpected motion are disruptive. Muted autoplay is more often allowed than autoplay with sound. It is not guaranteed. User activation, such as a click or tap, is the reliable way to start playback that the visitor requested.

`playsInline` matters on mobile platforms that otherwise present video fullscreen. A background promotional video that is allowed to autoplay should usually be muted and inline, and it must still be treated as optional behavior.

`play()` returns a Promise that can reject when autoplay is blocked or when playback fails. Code that calls `play()` must handle that rejection and leave the visitor a way to start playback manually.

Autoplay with sound is generally inappropriate for application interfaces. It surprises the visitor, may be blocked, and interferes with assistive technology and with other audio.

A background promotional video is decorative motion. If it is used, it should be muted, pausable, and omitted or replaced when the visitor prefers reduced motion. A user-initiated destination video should wait for the visitor. An informational safety presentation should wait for the visitor and keep native controls available. A video embedded inside a booking flow should not compete with the booking task, and it should not start on its own.

The user's ability to pause motion matters. A looping promotional video that cannot be paused is difficult for people who are distracted by motion and for people who need to read nearby content.

`prefers-reduced-motion` lets a page detect a preference for reduced motion and avoid non-essential animation. Data-saving preferences can indicate that large media should not load automatically. Not every browser exposes the same network or device preference APIs. A loading strategy should remain reasonable when those signals are unavailable. Evaluating them in script requires client-side behavior. A presentational video can instead avoid autoplay and let the visitor start playback.

## Core Web Vitals

Core Web Vitals describe page experience. The recommended thresholds are:

- **Largest Contentful Paint (LCP):** 2.5 seconds or less.
- **Cumulative Layout Shift (CLS):** 0.1 or less.
- **Interaction to Next Paint (INP):** 200 milliseconds or less.

These thresholds are evaluated at the **75th percentile** of relevant page visits. A result is judged by whether most visits meet the threshold, not by the single fastest visit.

A poster image or a displayed video frame can contribute to LCP when it is the largest contentful element in the viewport. Poster discovery therefore matters for a hero video whose poster is visible immediately. If that poster is genuinely critical, preloading it can help the browser discover it earlier. Preloading non-critical posters may compete with more important resources. Not every video or poster should be preloaded.

Video startup can delay the moment a frame replaces the poster, but the LCP candidate may already have been the poster. Resource contention occurs when video, poster, scripts, and other images compete for bandwidth. Layout reservation prevents the video box from shifting surrounding content. External players can add main-thread overhead through their own scripts.

Video quality measures are different from page-level Core Web Vitals:

| Measure | What it describes |
| --- | --- |
| Core Web Vitals | Page loading, visual stability, and responsiveness. |
| Video startup time | Time until playback presents a frame after play is requested or begins. |
| Playback buffering | Pauses while the player waits for more media data. |
| Playback quality | Whether the selected representation matches the network and the display. |
| Dropped frames | Frames the device failed to present in time. |

A page can have an acceptable LCP and still rebuffer during playback. A smooth video can still sit on a page with a slow LCP if the poster or another hero resource arrived late.

## Performance strategies

**A primary airline landing page.** The hero may include a promotional video, but the first useful content is the route search and the destination message. Prefer a prepared poster, reserved dimensions, and user-initiated playback. If muted autoplay is offered, keep controls available, do not play sound, and do not treat autoplay as guaranteed. Do not let the video file become an eager download that competes with the landing content unless the product has a specific reason and has inspected the result.

**A destination card below the viewport.** The visitor may never reach it. Use `preload="none"`, a poster, and user-initiated playback. Do not preload the video. The poster can load with the card when the card itself is rendered. If many cards exist, avoid giving every poster high priority.

**A page containing several promotional videos.** Do not load every video eagerly, and do not autoplay more than one. Each optional video should wait for a request to play, or at least avoid downloading media before it is needed. Several autoplaying videos multiply decoding, bandwidth, and motion.

**An optional aircraft presentation.** The presentation is secondary to the page task. Use a poster, `preload="none"`, native controls, and captions. Load media when the visitor chooses to watch.

**A booking confirmation page.** The confirmation and the next action matter more than promotional media. Do not autoplay a video. If a short explanation is offered, keep it optional and out of the critical path of the confirmation message.

**A mobile user with a slow network connection.** Prefer the poster and user-initiated playback. Avoid autoplay and avoid preloading media. A single large progressive file may be a poor fit. Adaptive streaming, when the catalog justifies it, can start with a smaller representation. The page should still remain usable if the video never loads.

## Advantages and limitations

Loading strategy is one of the few performance decisions the frontend fully owns. Its limitation is that a good hint cannot repair an oversized file, an unsupported codec, or a server that cannot serve ranges. Those belong to preparation and hosting.

## Architectural implications

Performance policy should be chosen per surface, not once for every video component. A shared component can expose `preload`, poster, and dimensions, while the page decides whether the video is critical, optional, or deferred. The default for optional media should protect the page task. Critical visual media should still reserve space and should not download more than the first view requires.
