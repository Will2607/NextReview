# The native video element

Native HTML multimedia playback lets a page present a video with browser controls, source selection, and timed text, without requiring a JavaScript player. The browser already knows how to discover the resource, buffer it, decode it, and respond to the user. A React application should use that behavior when it is sufficient, and add client-side control only when the interface needs it.

The primary example in this chapter is a fictional airline passenger-information presentation. It is an educational interface example. It is not an operational or certified aviation safety resource.

## The video, source, and track elements

The `video` element is the playback surface. It can take a single `src`, or it can contain `source` elements that offer alternative files. It can also contain `track` elements that attach timed text, and fallback content that appears when the browser cannot play the media.

`HTMLMediaElement` is the shared browser interface for media elements. It exposes playback state, timing, volume, buffering ranges, and methods such as `play()` and `pause()`. `HTMLVideoElement` extends that interface with video-specific properties, including the displayed video dimensions and playback-quality information.

Native playback controls are provided by the browser when the `controls` attribute is present. They differ slightly between browsers, and they already support keyboard operation in current browsers. A custom control bar must reproduce that operability. For many informational videos, native controls are the more reliable choice.

Fallback content is the text or markup placed inside the `video` element, after sources and tracks. Browsers that can play the video ignore it. Browsers that cannot play it can show it. Fallback text should explain that the presentation is unavailable and, where useful, point to a transcript.

## Properties and React names

HTML attribute names are not always the same as React property names. React uses camelCase for several media properties.

| HTML attribute | React property | Role |
| --- | --- | --- |
| `src` | `src` | URL of a single media resource. |
| `controls` | `controls` | Asks the browser to show native controls. |
| `autoplay` | `autoPlay` | Asks the browser to start playback when it can. Subject to autoplay policy. |
| `muted` | `muted` | Starts the element muted. |
| `loop` | `loop` | Seeks back to the start when playback ends. |
| `playsinline` | `playsInline` | Asks for inline playback instead of forcing fullscreen on platforms that otherwise do that, notably iOS. |
| `preload` | `preload` | Hint about how much media to load before playback. |
| `poster` | `poster` | URL of a still image shown before playback provides a frame. |
| `width` | `width` | Display width in CSS pixels. |
| `height` | `height` | Display height in CSS pixels. |
| `crossorigin` | `crossOrigin` | CORS mode for the media request. |
| `disablepictureinpicture` | `disablePictureInPicture` | Asks the browser not to offer picture-in-picture. |
| `controlslist` | `controlsList` | Suggests hiding selected native controls, such as download, where the browser supports the attribute. |

`controls`, `src`, `muted`, `loop`, `preload`, `poster`, `width`, and `height` are standard media attributes. `playsInline` is widely used for mobile inline playback. `disablePictureInPicture` and `controlsList` have browser compatibility limitations. `controlsList` can hide a download control in browsers that implement it. It is not digital rights management, and it does not prevent a determined download or redistribution.

`crossOrigin` matters when the page later needs pixel access, canvas capture, or credentialed cross-origin media behavior. It does not authorize a private video by itself.

The `loading` attribute on `video` is documented by MDN as a way to defer loading, including the poster, until the element is near the viewport. Support is not universal across every browser version. React DOM typings may also lag the HTML attribute. The practical examples in this collection therefore do not set `loading` on `video`. They use `preload` and conditional rendering instead, and they treat native video lazy loading as an optional enhancement only after browser support and type compatibility have been confirmed for the target application.

## Source selection and MIME types

When several `source` elements are present, the browser examines them in order and selects the first resource it considers playable. Each source should declare a `type` so the browser can reject an unsupported candidate without downloading the whole file.

A MIME type names the container format. `video/mp4` describes an MP4 container. `video/webm` describes a WebM container. The container MIME type does not necessarily guarantee support for the encoded video and audio codecs inside that container. A browser can accept `video/mp4` and still fail to decode a particular codec profile.

The optional `codecs` parameter makes the declaration more precise:

```html
<source src="/videos/airline-information.mp4" type='video/mp4; codecs="avc1.42E01E, mp4a.40.2"' />
<source src="/videos/airline-information.webm" type='video/webm; codecs="vp9, opus"' />
```

Those codec strings are illustrative. They must match the actual encoded streams of a real file. Declaring a codec string that does not match the file can cause the browser to skip a source it could have played, or to attempt a source it cannot play.

`HTMLMediaElement.canPlayType()` asks the browser whether it believes it can play a given type. The result is an empty string, `"maybe"`, or `"probably"`. An empty string means the browser does not report support. `"maybe"` and `"probably"` are capability hints. Capability detection does not guarantee successful playback, because the actual streams, device decoder, and network response can still fail.

```tsx
function describeMp4Support(video: HTMLVideoElement): string {
  const support = video.canPlayType("video/mp4");

  if (support === "probably" || support === "maybe") {
    return "The browser reports that MP4 playback may be possible.";
  }

  return "The browser does not report MP4 playback support.";
}
```

This helper inspects a capability hint. It does not start playback and does not prove that a specific file will play.

## Media element lifecycle

Playback moves through several states. The exact event order depends on the browser, the network, cache state, and whether the user seeks. The following stages describe responsibilities, not a universal sequence.

1. **Resource selection.** The browser chooses a `src` or the first usable `source`.
2. **Metadata loading.** Duration, dimensions, and track information become available. `loadedmetadata` marks this stage. `duration` may still be unknown for some streams.
3. **Buffering.** The browser requests media data and fills the ranges described by `buffered`.
4. **Playback readiness.** `loadeddata` means the first frame is available. `canplay` means playback can start, while the browser estimates that more buffering may still be needed. `canplaythrough` means the browser estimates that playback can continue to the end without stopping for more data. That estimate is not a guarantee that playback will never buffer.
5. **Playing.** `play` means playback has been requested or resumed. `playing` means playback has actually started after any initial wait.
6. **Paused playback.** `pause` means playback is paused. `paused` is true while that remains the case.
7. **Seeking.** `seeking` means the playhead is moving to another time. `seeked` means the seek has completed. `seekable` describes the ranges that can be sought.
8. **Playback completion.** `ended` means the end of the media was reached. `ended` on the element is then true.
9. **Playback errors.** `error` means the resource could not be fetched or the format could not be played. The application should present an accessible error and keep the fallback or transcript available.

Other events describe waiting. `waiting` means playback stopped because the next data is not yet available. `stalled` means the browser is trying to fetch data and is not receiving it. `timeupdate` fires as `currentTime` changes during playback. It is useful for progress displays and too frequent to use for expensive work on every event.

## Playback properties

| Property | Meaning |
| --- | --- |
| `currentTime` | Current playback position in seconds. |
| `duration` | Media duration in seconds, when known. |
| `paused` | Whether playback is paused. |
| `ended` | Whether playback has reached the end. |
| `volume` | Volume from 0 to 1. |
| `muted` | Whether audio is muted. |
| `playbackRate` | Playback speed. `1` is normal speed. |
| `readyState` | How much media data is currently available for playback. |
| `networkState` | Current network activity of the element. |
| `buffered` | `TimeRanges` already received. |
| `seekable` | `TimeRanges` that can be sought. |

These properties are read in the browser. A Server Component cannot observe them during server rendering, because playback has not started there.

## Methods

`play()` starts or resumes playback. It returns a Promise. The Promise resolves when playback begins and rejects when playback cannot start, including when autoplay policy refuses the request. A caller must handle rejection. Ignoring it leaves an unhandled rejection and no explanation for the user.

`pause()` pauses playback. It does not unload the resource.

`load()` resets the element and starts resource selection again. It is appropriate after the source list changes, or when a player needs to discard the current resource. Calling it has a cost, because the browser may request metadata or media again.

## Typed playback example

The following example is a Client Component because it uses a ref, an event handler, and `play()`. It is illustrative. The referenced file is not assumed to exist.

```tsx
"use client";

import { useRef, useState } from "react";

export function PassengerInformationPlayer() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playbackMessage, setPlaybackMessage] = useState(
    "The passenger information video is paused.",
  );

  async function startPlayback(): Promise<void> {
    const video = videoRef.current;

    if (video === null) {
      setPlaybackMessage("The video element is not available.");
      return;
    }

    try {
      // play() returns a Promise. Autoplay policy or a missing resource can reject it.
      await video.play();
      setPlaybackMessage("Playback started.");
    } catch (error: unknown) {
      const reason =
        error instanceof Error ? error.message : "Playback could not start.";
      setPlaybackMessage(reason);
    }
  }

  function handlePause(): void {
    setPlaybackMessage("The passenger information video is paused.");
  }

  return (
    <section aria-labelledby="passenger-information-title">
      <h2 id="passenger-information-title">Passenger information</h2>
      <video
        ref={videoRef}
        controls
        playsInline
        preload="none"
        poster="/images/posters/airline-information.jpg"
        width={1280}
        height={720}
        onPause={handlePause}
      >
        <source src="/videos/airline-information.mp4" type="video/mp4" />
        Your browser cannot play this passenger information video.
      </video>
      <button type="button" onClick={() => void startPlayback()}>
        Play passenger information
      </button>
      <p role="status">{playbackMessage}</p>
    </section>
  );
}
```

The ref is typed as `HTMLVideoElement`, so playback methods are available without an unsafe assertion. The button starts playback from a user action, which is the appropriate moment to call `play()`. The rejection path updates visible status text. Native controls remain available, so the custom button is an additional control rather than the only way to operate the video.

## Server Components and Client Components

Rendering a native `video` element does not inherently require a React Client Component. The browser can provide native playback controls without React hydration. A Server Component can render the element, its sources, its poster, and its tracks.

A Client Component becomes necessary when the interface needs:

- Programmatic playback control, including `play()` and `pause()`.
- React state that changes with playback.
- Browser API access, such as reading `currentTime` or calling `canPlayType()`.
- Event handlers such as `onPause` or `onError`.
- A custom playback interface.
- Player lifecycle management, including creating and destroying a streaming library.

Native browser interactivity and React interactivity are different layers. Native controls work because the browser owns the element. React interactivity works because client code receives events and updates state after hydration. Adding `"use client"` to a page that only needs native controls sends unnecessary client JavaScript and creates a wider hydration boundary than the video requires.

## Advantages and limitations

Native playback is simple, accessible by default when controls are present, and independent of a player library. Its limitations are real. Browser controls differ. Codec support differs. Autoplay is not guaranteed. A single progressive file may be too large for some networks. Those limitations are reasons to choose formats and loading carefully, or to adopt streaming later. They are not reasons to replace native controls for every informational video.

## Architectural implications

The native element is the playback foundation even when a library is added later. HLS.js still attaches to an `HTMLMediaElement`. Accessibility still depends on controls, captions, and text alternatives. Architecture should keep the element presentational when native controls are enough, and isolate client behavior to the component that actually manages playback.
