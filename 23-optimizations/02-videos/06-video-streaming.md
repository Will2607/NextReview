# Video streaming

Video delivery is the path from stored media to a player that can start, seek, and continue playback. Progressive download sends a conventional file. Adaptive streaming sends a manifest and then segments from one of several prepared representations. Those mechanisms solve different problems, and a range request is not the same thing as adaptive bitrate streaming.

This chapter is the architecture view of delivery. Illustrative manifests use placeholder paths. They are not created here, and the example host is not an operational streaming service.

## Progressive download

Progressive download retrieves a conventional multimedia file over HTTP. The browser can start playback before the complete file has been downloaded, provided enough of the file has arrived and the file is organized so that playback can begin from the data received so far.

The browser buffers incoming data. Seeking asks for another position. Random access to file regions lets the browser request the part of the file that contains the requested time, rather than waiting for a strictly sequential download from the beginning.

File organization influences startup. An MP4 file stores media samples and a metadata index. If that index is at the end of the file, the browser may need the end of the file before it can interpret the media. Fast-start preparation places the metadata near the beginning so playback can start earlier. This is a packaging concern. The frontend cannot repair a file whose index is unreachable until most of the file has arrived, except by requesting ranges if the server supports them.

## HTTP range requests

A range request asks for part of a resource. The client sends a `Range` header, such as `Range: bytes=0-1023`. The server advertises support with `Accept-Ranges`, commonly `Accept-Ranges: bytes`. A successful partial response uses status `206 Partial Content` and a `Content-Range` header that identifies the returned bytes and the full size.

If the requested range cannot be satisfied, the server can respond with `416 Range Not Satisfiable`. If ranges are not supported, the server may ignore the range and return `200` with the full resource.

Illustrative exchange for a progressive destination video:

```http
GET /videos/lisbon-destination.mp4 HTTP/1.1
Host: media.example.com
Range: bytes=0-1023
```

```http
HTTP/1.1 206 Partial Content
Content-Type: video/mp4
Accept-Ranges: bytes
Content-Range: bytes 0-1023/18432000
Content-Length: 1024
```

The host and sizes are illustrative. They do not describe a measured file or a live server.

Range requests are useful for seeking, for partial downloads, and for resuming multimedia retrieval. The browser can ask for the bytes around a seek target instead of downloading the file from the start again.

HTTP range requests alone do not provide adaptive bitrate streaming. They retrieve portions of one representation. Adaptive streaming selects among several representations. The server and delivery infrastructure must support range behavior for progressive seeking to work. A static host that always returns the full file can still play video, but seeking and startup can be less efficient.

## HLS

HTTP Live Streaming delivers media as playlists and segments. A **multivariant playlist** lists alternative **renditions**, also called variant streams, often at different resolutions and bitrates. A **media playlist** lists the segments of one rendition. Playlist files commonly use the `.m3u8` extension.

**Multimedia segments** are the pieces the player downloads and appends or plays in sequence. HLS is used for video on demand and for live playback. A video-on-demand playlist describes a complete presentation. A live playlist is updated as new segments become available.

Illustrative multivariant playlist:

```text
#EXTM3U
#EXT-X-VERSION:3
#EXT-X-STREAM-INF:BANDWIDTH=800000,RESOLUTION=640x360
/hls/destination/360p/index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=1400000,RESOLUTION=854x480
/hls/destination/480p/index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=2800000,RESOLUTION=1280x720
/hls/destination/720p/index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=5000000,RESOLUTION=1920x1080
/hls/destination/1080p/index.m3u8
```

`#EXTM3U` identifies the file as an HLS playlist. `#EXT-X-VERSION` declares the playlist version the tags rely on. Each `#EXT-X-STREAM-INF` describes one variant. `BANDWIDTH` is the peak bandwidth associated with that variant. `RESOLUTION` is the frame size of that variant. The following line is the media playlist for that variant. The paths are placeholders.

Illustrative media playlist:

```text
#EXTM3U
#EXT-X-VERSION:3
#EXT-X-TARGETDURATION:6
#EXT-X-MEDIA-SEQUENCE:0
#EXTINF:6.0,
/hls/destination/720p/segment-0.ts
#EXTINF:6.0,
/hls/destination/720p/segment-1.ts
#EXT-X-ENDLIST
```

`#EXT-X-TARGETDURATION` is the maximum segment duration in the playlist. `#EXT-X-MEDIA-SEQUENCE` is the sequence number of the first segment. Each `#EXTINF` gives the duration of the following segment. `#EXT-X-ENDLIST` marks a finished video-on-demand playlist. A live playlist omits that end marker and is refreshed.

The player retrieves a playlist, selects a compatible variant, and then requests media segments. It does not need the whole presentation before playback can start.

The delivery roles are distinct:

- The **video origin** stores or produces the media that will be packaged.
- The **encoder or transcoder** creates compressed representations.
- The **packager** writes playlists and segments.
- **Object storage** can hold those playlists and segments.
- The **CDN** caches and delivers them.
- The **browser player** reads the playlist, chooses segments, buffers them, and plays them.

## MPEG-DASH

MPEG-DASH describes a presentation with a Media Presentation Description, usually stored as an MPD manifest. The manifest lists periods, **adaptation sets**, and **representations**. An adaptation set groups alternatives of the same kind, such as video representations of one presentation. A representation is one encoded alternative, typically at a given resolution and bitrate. The player requests media segments and can switch representations during adaptive playback.

HLS and MPEG-DASH solve a similar problem with different manifests and packaging conventions. HLS uses M3U8 playlists. DASH uses an MPD. Not every browser supports both protocols natively. Safari has native HLS playback. Many other browsers play HLS through Media Source Extensions and a library such as HLS.js. DASH is commonly played with a library such as dash.js, which uses Media Source Extensions. dash.js is introduced here conceptually. This collection does not implement it.

## Adaptive bitrate streaming

Adaptive bitrate streaming prepares multiple representations of the same presentation. The player estimates network throughput, observes buffer occupancy, selects a representation, and may switch representations while playback continues. The goal is stable playback: start soon enough, avoid emptying the buffer, and use a higher representation when the network and the buffer can support it.

Available representations in the illustrative scenario:

- 360p
- 480p
- 720p
- 1080p

A possible sequence:

1. The player starts with an appropriate initial representation, often a modest one so playback can begin without waiting for the largest segments.
2. It estimates available throughput from recent downloads.
3. Network conditions improve.
4. It selects a higher-quality representation for later segments.
5. Available bandwidth decreases.
6. It selects a lower-quality representation to reduce buffering risk.

Real adaptation algorithms differ between players. This sequence is an explanation of the problem, not the exact internal algorithm used by HLS.js.

Adaptive streaming requires pre-generated or dynamically produced representations. The player does not create higher-resolution video from a lower-resolution source merely by changing quality levels. If a 1080p representation was never encoded, selecting a higher quality cannot invent that detail.

## Media Source Extensions

Media Source Extensions let a script feed media data to an `HTMLMediaElement`. `MediaSource` represents the source attached to the element. `SourceBuffer` receives compatible multimedia segments. The player appends those segments programmatically, and the media element plays the buffered result.

HLS.js and dash.js use Media Source Extensions in browsers where they must implement the streaming protocol themselves. MSE is a browser API. It is not a complete streaming protocol. The appended data must still use codecs and segment formats the browser can decode. Browser and codec compatibility still matter.

## HLS.js

HLS.js is a JavaScript library that plays HLS in browsers that can use Media Source Extensions. It solves the problem of HLS playback where native HLS is unavailable or unsuitable. Some browsers, notably Safari, can play HLS natively by assigning the manifest URL to the media element. Applications may prefer native HLS playback or HLS.js depending on browser behavior and product requirements.

This collection uses a native-first approach:

1. Check whether the video element reports native HLS support.
2. If native HLS is suitable, use the provided manifest URL directly.
3. Otherwise, check `Hls.isSupported()`.
4. If supported, initialize HLS.js.
5. Attach the player to the media element.
6. Load the manifest using the documented API.
7. Handle unsupported playback.
8. Destroy the HLS.js instance during cleanup.

Native HLS support can be checked with `canPlayType` for an HLS MIME type such as `application/vnd.apple.mpegurl`. A non-empty result is a capability hint, not a guarantee. If native playback later fails, the application should show an accessible error. Falling back automatically can be appropriate in a production player, but the failure must still be handled.

The documented HLS.js v1 API used here is:

- `Hls.isSupported()` reports whether the library can run in the current browser.
- `new Hls()` creates a player instance. Each mounted player should own its instance.
- `hls.attachMedia(video)` binds the instance to the media element.
- `hls.loadSource(url)` loads the manifest.
- `hls.on(Hls.Events.ERROR, handler)` receives errors. The handler receives the event name and an error data object that includes `fatal`, `type`, and `details`.
- `hls.destroy()` releases the instance.

Error types include network errors, media errors, key-system errors, mux errors, and other errors. A non-fatal error may be recovered by the library. A fatal error means playback cannot continue with the current attempt. This collection handles fatal errors by showing an error state and destroying the instance. It does not implement uncontrolled retries or a full recovery algorithm. The HLS.js documentation describes `recoverMediaError()` for some fatal media errors. That recovery is optional production behavior and is not used as an automatic loop here.

Lifecycle cleanup matters when a component unmounts, when the source URL changes, and when React Strict Mode re-runs effects during development. Without cleanup, a previous instance can keep requesting segments, keep listeners attached, and update state for a source that is no longer current.

The adaptive player requires an existing, correctly hosted HLS manifest and compatible multimedia segments. Cross-origin manifests and segments must be served with CORS headers that allow the page origin to read them. Without that permission, HLS.js cannot fetch the playlist or the segments for Media Source Extensions playback.

The optional dependency is documented here and is not installed by this collection:

```bash
npm install hls.js
```

## React streaming and video streaming

React and Next.js streaming progressively deliver application rendering output. It relates to Suspense boundaries and to when application UI becomes available. A fallback can appear while a Server Component waits for metadata.

Video streaming delivers multimedia data progressively. It relates to manifests, media segments, buffering, decoding, and playback. It starts in the browser after the player has a source.

These concepts must not be confused. A Suspense fallback does not mean that video segments are arriving. A buffering indicator does not mean that the server is still streaming React output.

An application may use both mechanisms simultaneously:

1. Next.js streams a destination page, so the surrounding layout can appear before every server component has finished.
2. A Suspense boundary resolves multimedia metadata, such as the title, poster path, and manifest URL.
3. The browser initializes a video player from that metadata.
4. The player independently requests HLS segments.

Next.js owns the page output and the metadata request. The browser and the player own segment retrieval, buffering, and playback. The media CDN owns delivery of the manifest and segments.

## Advantages and limitations

Progressive download is enough for short files and simple hosting. Adaptive streaming is useful when viewers have different networks and screens, and it requires a packaging pipeline. HLS.js adds compatibility and also adds client JavaScript, lifecycle duties, and CORS requirements.

## Architectural implications

Delivery architecture should be chosen from the catalog and the audience, not from the presence of a player component. A short confirmation clip can remain a progressive file. A long destination film served to many networks benefits from prepared representations and a player that can switch among them. The frontend must still clean up players, declare captions, and avoid treating application streaming as media delivery.
