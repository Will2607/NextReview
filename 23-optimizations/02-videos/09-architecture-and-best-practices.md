# Architecture and best practices

Video architecture assigns ownership. Someone produces the media, someone encodes it, someone stores it, someone delivers it, and the frontend decides when the browser should request it and how the visitor can operate it. A component library cannot compensate for an unowned media pipeline.

This chapter compares delivery approaches, lists recurring mistakes, and proposes a multimedia strategy for an enterprise airline application. It does not measure a deployment.

## Responsibilities

**Multimedia architecture** is the set of decisions that connect production, storage, delivery, playback, and observation.

**Content ownership** identifies who may publish, replace, and retire a video. Marketing may own destination films. Operations may own passenger-information media. The application should not become the accidental owner of files that editorial teams need to replace.

**Asset lifecycle management** covers ingestion, review, captioning, encoding, publication, versioning, and retirement. A replaced video needs a new URL or an explicit cache invalidation plan.

**Video delivery strategy** chooses progressive files, adaptive streams, or an external player for each class of media.

**Infrastructure ownership** decides whether the organization runs storage and packaging, or delegates them to a managed service.

**Storage** keeps originals and published representations. **Transcoding** creates the published representations. **CDN distribution** serves them near viewers.

**Player selection** chooses native controls, an embed, or a streaming player. Most informational videos do not need a custom player.

**Responsive design** sizes the player to the layout and avoids sending a representation far larger than the displayed frame when alternatives exist.

**Accessibility, privacy, and security** remain requirements of the published experience, not optional additions after launch.

**Operational scalability** is the ability to add videos and viewers without enlarging application deployments or overloading request handlers.

**Maintainability** depends on stable metadata contracts, versioned URLs, and player code that releases its resources.

**Observability** records whether playback starts, fails, or stalls, without collecting more visitor data than the product needs.

## Architectural comparison

**Native HTML video with local assets** is the smallest design. The application repository or deployment contains the files, and the browser plays them with native controls. This is sufficient for a few short, stable clips in a controlled environment. It becomes costly when the catalog grows, because media changes are tied to application releases and deployment artifacts grow with every file.

**Native HTML video with external storage** keeps the same player and moves the bytes to object storage. The application stores metadata and URLs. This is sufficient when progressive playback is acceptable and the organization wants media updates without rebuilding the frontend. The storage service must still provide correct content types, caching, and range support.

**Progressive multimedia delivery through a CDN** places that external storage behind a cache. Repeated views can be served from the edge. Seeking still depends on range support. One file is still one representation, so a high-bitrate file remains expensive for a slow network.

**HLS adaptive streaming** publishes a manifest and several representations. It becomes beneficial when the same presentation must serve different networks and screens, or when the media is long enough that starting with a smaller representation improves the chance of stable playback. It requires packaging, CORS where the player reads cross-origin media, and a player that can use native HLS or Media Source Extensions.

**MPEG-DASH adaptive streaming** solves a similar problem with an MPD manifest and representations. It is appropriate when the delivery platform and the chosen player are built around DASH. It is not natively supported by every browser, so a library such as dash.js is commonly required. A product should not adopt DASH only because it is adaptive, if the rest of the platform already standardizes on HLS.

**YouTube or Vimeo embedding** is appropriate when the media is already published on that platform and the organization accepts a third-party player. It reduces hosting work. It adds external requests, provider controls, and privacy considerations. A facade is appropriate when the embed is optional.

**Managed video processing and delivery platforms** accept a source file and can produce playable representations, posters, and delivery URLs. They reduce infrastructure complexity when the team should not operate encoding and packaging. They still require the application to render an accessible player, to protect private media, and to understand which responsibilities the provider actually performs.

Simple native playback is sufficient when the video is short, the audience can receive one well-prepared file, and native controls meet the interface need. Adaptive streaming becomes beneficial when one file cannot serve the range of conditions the audience actually has. A managed platform may reduce infrastructure complexity when encoding, packaging, and delivery would otherwise become a separate system the product team must operate.

Not every application needs a custom player. Native controls are preferable until the product needs behavior the browser does not provide.

## Common anti-patterns

Storing large multimedia libraries inside the application repository couples media to releases and enlarges clones and deployments.

Loading every video eagerly spends bandwidth on media the visitor may never play.

Autoplaying multiple videos multiplies decoding, bandwidth, and motion.

Autoplaying videos with sound is disruptive and is often blocked.

Preloading non-critical multimedia competes with resources the current page needs.

Ignoring poster optimization leaves a large image in the critical path or a missing placeholder before playback.

Missing explicit layout dimensions allows the video box to shift surrounding content.

Using high-resolution video unnecessarily transfers detail the displayed frame cannot show.

Ignoring browser codec compatibility produces a file that some visitors cannot play.

Implementing custom controls without accessibility support removes the keyboard and naming behavior native controls already provide.

Introducing unnecessary Client Component boundaries sends playback markup through client JavaScript when the browser could operate native controls directly.

Failing to destroy player instances leaves network requests and media resources alive after the component is gone.

Ignoring source changes in player lifecycle management can leave the previous stream attached, or can let an old callback update the new source's state.

Assuming Suspense handles video buffering confuses pending application data with pending media data.

Confusing React streaming with multimedia streaming hides which system is still waiting.

Assuming object storage automatically provides adaptive streaming leaves the catalog with single files and no representations.

Proxying every multimedia request through an application server without justification moves bandwidth, duration, range handling, and concurrency onto a component that is not the media origin.

Using unrestricted external resource URLs lets content choose the media host.

Ignoring CORS and CSP requirements causes playback or caption loading to fail, or encourages an overly broad policy.

Assuming hidden controls provide content protection mistakes interface design for authorization.

Ignoring third-party privacy implications treats an embed as if it were a first-party file.

Selecting a video architecture without measuring user experience leaves startup, buffering, and errors unobserved. Measurement should follow implementation. This lesson does not perform it.

## Video observability

Useful multimedia quality metrics describe playback, not only page load.

- **Playback startup time** is the time from the start request until playback begins.
- **Time to first frame** is the time until the first video frame is presented.
- **Rebuffering count** is the number of times playback stopped to wait for data after it had started.
- **Rebuffering duration** is the total time spent waiting during those pauses.
- **Rebuffering ratio** relates waiting time to playback time.
- **Playback errors** record failures to load or decode.
- **Playback completion rate** records how often playback reaches the end.
- **Selected bitrate** records the data rate of the representation in use.
- **Selected video representation** records which prepared quality was chosen.
- **Dropped frames** record frames that were not presented in time.
- **Video engagement** records whether the visitor started, continued, or abandoned playback.

`HTMLMediaElement` events provide the timing points for start, waiting, errors, and completion. `TimeRanges` describes buffered and seekable intervals. `HTMLVideoElement.getVideoPlaybackQuality()` returns playback-quality information, including frame counts, and MDN describes it as widely available in current browsers. Older browsers may not provide it, so a measurement design should tolerate its absence. Performance APIs can relate media timing to page timing. They do not replace media events.

Page performance and video Quality of Experience are different. LCP can be acceptable while playback rebuffers. A video can start quickly on a page whose largest image arrived late.

Privacy-conscious multimedia analytics records operational events without identifying the visitor unless identification is required and justified. This collection does not implement tracking and does not collect user information.

## Performance validation

Engineers can investigate video behavior manually. This collection does not run these tools.

Chrome DevTools Network panel shows request URLs, content types, range requests, partial responses, playlist requests, segment requests, cache behavior, and transfer sizes.

Chrome DevTools Performance panel shows main-thread work, including third-party player script.

Browser media inspection tools can show the current source, buffer, and playback state.

Lighthouse and PageSpeed Insights report page-level findings, including layout and loading issues that posters and embeds can influence. They do not replace playback observation.

Player analytics and Real User Monitoring can show startup, errors, and buffering from real visits, if the product has chosen to collect those events.

Inspect video request URLs, poster requests, content types, range requests, partial responses, playlist requests, multimedia segment requests, cache behavior, resource transfer sizes, startup delays, playback errors, buffering, dropped frames, main-thread work, LCP candidates, and layout shifts.

Cold-cache measurements show the first retrieval. Warm-cache measurements show reuse. Fast and slow network conditions change startup and representation choice. Desktop and mobile devices differ in decoding capability, autoplay behavior, and display size. Laboratory measurements are repeatable and do not represent every visitor. Field measurements reflect real visits and vary with device and network.

A conceptual manual procedure:

1. Open the page with an empty cache and record the poster request, the video or manifest request, and whether media loads before playback is requested.
2. Confirm the content type and, for a progressive file, whether a range request receives a partial response.
3. Start playback and note startup delay, errors, and buffering.
4. Seek and confirm that the player requests the needed range or segment.
5. Repeat with a warm cache, on a narrow viewport, and with reduced motion enabled.
6. Confirm that captions load and that controls can be operated from the keyboard.
7. Compare the observations with the intended loading strategy. Do not treat one laboratory run as a field result.

## Enterprise airline architecture

**Landing page promotional video.** The business requirement is to present the airline without delaying route search. The source can be a prepared progressive file on object storage behind a CDN, with an H.264 and AAC MP4 baseline. Playback is user-initiated by default, with native controls. Loading uses a prepared poster, reserved dimensions, and no eager media download unless the product later justifies muted autoplay. Streaming is optional for a short loop. The poster and the page can be cached independently of the video. Captions are required if the video contains speech or meaningful sound. The media origin should be first-party or otherwise reviewed for privacy. The media pipeline owns encoding and storage. The frontend owns loading and layout. This approach keeps the landing task available even if the video is never played.

**Destination marketing video.** The requirement is to present a place after the visitor shows interest. The source can be a CMS reference to a versioned media URL. Playback is user-initiated. Loading uses `preload="none"` and a poster. A longer film can use HLS when networks vary. Metadata can be cached. Media caching belongs to the CDN. Captions and a transcript support visitors who cannot hear or who prefer to read. Public marketing media can use public URLs. The CMS owns editorial metadata. The media platform owns the file. This approach avoids downloading every destination film on a listing page.

**Aircraft cabin presentation.** The requirement is to show seats and cabin layout as optional detail. The source is a short presentation with a poster. Native controls and user-initiated playback are sufficient. A progressive file is enough if it is short and prepared at a resolution appropriate to the player. Cache the versioned file. Provide captions for narration and a text description of the cabin. Do not autoplay. The frontend owns the optional placement. This approach keeps cabin media from competing with fare selection.

**Fictional passenger safety presentation.** The requirement in this educational example is to present fictional passenger information with clear controls. It is not an operational safety system. The source should be a stable, versioned file. Playback must be user-initiated, with native controls, captions, and a transcript. Loading should not autoplay. A progressive file is acceptable when the presentation is short and must remain understandable. Cache the published version, and replace it by URL when the content changes. Access should match the publication policy. This approach favors comprehension and control over promotional motion.

**Airport service explanation.** The requirement is to explain a service such as lounge access or baggage drop. The source can be CMS-managed. Playback is user-initiated. A short progressive file or an adaptive stream can be used according to duration and audience. Captions are required for spoken explanation. The page should remain readable if the video fails. This approach treats the video as supporting explanation.

**Optional video inside a booking experience.** The requirement is to offer help without delaying selection or payment. The source should be optional and outside the critical path. Playback is user-initiated. Loading must not preload the media. A short progressive file is usually enough. Do not autoplay. Provide captions and a text equivalent of the instruction. Security matters if the booking page is authenticated, but a public help video does not need a private URL. Multimedia should not unnecessarily delay the primary booking or payment journey.

**CMS-managed multimedia content.** The requirement is to let editors replace titles, posters, captions, and media references. The CMS stores metadata and identifiers. The media system stores bytes. The application resolves a published record into serializable props. Playback follows the rules of the surface that displays the record. Caching must distinguish metadata updates from media replacements. Caption files are part of the publication checklist. Authorization is applied when the record is not public. This approach keeps editorial changes from requiring a frontend release, provided URLs are versioned and the player contract stays stable.

## Conceptual review

Browser multimedia behavior determines source selection, buffering, decoding, autoplay limits, and native controls. React determines which components render markup and which components own interaction. Next.js determines how metadata is fetched, how Server Components render, and how Suspense waits for application data. Video encoding determines the representations the browser can request. Video hosting determines where those representations live. Video streaming determines whether the player receives one file or a sequence of segments from prepared representations. Multimedia performance depends on when those requests start and on how much data they transfer. Caching is separate for metadata, page output, and media bytes. Accessibility requires operable controls and text alternatives. Security requires trusted origins, appropriate policies, and authorization for private media. Frontend architecture keeps those responsibilities visible instead of treating a video as a single tag.

The Fonts lesson is outside this collection.
