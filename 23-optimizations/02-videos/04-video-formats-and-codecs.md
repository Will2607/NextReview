# Video formats and codecs

A video file is not defined by its extension alone. The container organizes the media. The codecs describe how the pictures and sound were compressed. Playback succeeds only when the browser can read the container and decode the streams inside it.

This chapter stays at a frontend architecture level. It explains the decisions that affect compatibility, delivery, and seeking. It is not a codec implementation course.

## Video containers

A container is a file format that holds one or more media tracks together with the information needed to play them in time.

**MP4** is the most widely used container for web delivery. It commonly carries H.264 video and AAC audio, and it can also carry other codecs when the producer and the target browsers support them.

**WebM** is a container commonly used with VP9 or AV1 video and Opus or Vorbis audio. It is useful as an alternative representation when the target browsers support those streams.

**MOV** is a container associated with production workflows and with QuickTime-family files. It can be appropriate as a source for editing. It is not the usual delivery container for a public airline page, because browser support and delivery tooling are more consistent around MP4 and WebM.

Containers can contain encoded video, encoded audio, timing information, subtitle tracks, and metadata. A delivery file may include only video and audio. Captions for the web are often supplied separately as WebVTT, even when the container could hold subtitle tracks.

```text
Multimedia container
    |
    +-- Encoded video track
    |
    +-- Encoded audio track
    |
    +-- Timing information
    |
    +-- Metadata
    |
    +-- Optional additional tracks
```

The video track holds the compressed pictures. The audio track holds the compressed sound. Timing information tells the player when each sample should be presented, which is what keeps speech aligned with the picture. Metadata can include duration, dimensions, language, and production details. Optional additional tracks can include alternate audio, subtitles, or other timed data. The browser must understand the container well enough to find those tracks, and it must understand each codec well enough to decode the tracks it intends to play.

A file extension does not identify every encoded stream inside the container. Two files named `.mp4` can contain different video codecs, different audio codecs, and different profiles. Source declarations should therefore use a MIME type, and a `codecs` parameter when the exact streams are known.

## Video codecs

**H.264 / AVC** is the compatibility baseline for many web videos. Hardware decoding is common. Compression efficiency is lower than newer codecs at the same perceived quality, which usually means a larger file or a higher bitrate for comparable results. Licensing considerations exist for H.264, and product teams should confirm the obligations that apply to their distribution model rather than assuming the codec is unrestricted.

**H.265 / HEVC** can compress more efficiently than H.264. Encoding and decoding are more complex. Browser and device support is uneven, and licensing is a significant architectural constraint. It is not a safe default for a public website that must play across ordinary browsers.

**VP9** is commonly delivered in WebM. It can be more efficient than H.264. Hardware support depends on the device. It is a reasonable alternative representation when the audience includes browsers that decode it well, usually alongside an H.264 MP4 fallback.

**AV1** is designed for efficient compression and is increasingly relevant for web delivery. Encoding is computationally expensive. Decoding support and hardware acceleration vary by browser and device. AV1 can reduce transferred data when the audience can decode it, and it can fail on devices that cannot.

Compression efficiency, encoding complexity, decoding complexity, hardware acceleration, browser compatibility, device compatibility, and licensing all affect the choice. A codec that compresses well is still a poor choice if the target devices decode it in software, or cannot decode it at all.

This chapter does not claim that every browser and device supports every codec, and it does not provide universal compatibility percentages. Support changes by browser version, operating system, and hardware. Compatibility should be checked against current browser documentation and against the devices the product actually serves. `canPlayType()` can report a hint for a specific type string. It does not replace that review, and it does not guarantee playback.

## Audio codecs

**AAC** is the usual audio codec paired with H.264 in MP4 delivery. **Opus** is commonly paired with VP9 or AV1 in WebM, and it can also appear in other containers.

Audio codec compatibility also matters. A browser that can decode the video stream can still fail to play the file if it cannot decode the audio stream, or it may play pictures without sound. A silent promotional loop and a narrated cabin presentation therefore have different audio requirements, and both still need a codec the player can decode when audio is present.

## Realistic combinations

| Delivery role | Container | Video | Audio |
| --- | --- | --- | --- |
| Compatibility baseline | MP4 | H.264 | AAC |
| Alternative representation | WebM | VP9 | Opus |
| Efficient representation where supported | MP4 or WebM, depending on the packaging choice | AV1 | AAC or Opus, depending on the container and target players |

AV1-based representations are compatible only when the container, the audio codec, and the target players all support that combination. An AV1 file is not a universal replacement for the H.264 baseline.

## Compression fundamentals

Web video compression is usually **lossy**. The encoder discards information that is less important to perception, which reduces size and can introduce visible artifacts when too much is discarded.

**Spatial redundancy** is repetition within one frame. A cabin wall with a large area of similar color can be represented more compactly than a detailed crowd.

**Temporal redundancy** is repetition across frames. If the camera holds on a destination landscape, later frames can be described partly by reference to earlier frames.

**Intra-frame compression** compresses a frame using information from that frame. **Inter-frame compression** describes a frame using differences from other frames. Inter-frame compression is efficient for continuous motion and makes later frames depend on earlier ones.

A **keyframe** is a frame that can be decoded without depending on earlier frames. A **Group of Pictures** is a sequence that starts with a keyframe and continues with frames that may depend on it.

Keyframe placement influences seeking, segment boundaries, adaptive streaming, and encoding efficiency. Seeking is faster and more reliable when the player can start from a nearby keyframe. If keyframes are far apart, a seek may need to decode more dependent frames before the requested picture can be shown. Adaptive streaming segments generally need to begin at points where decoding can start cleanly, so keyframe placement and segment duration are related. More frequent keyframes make seeking and segment boundaries easier and usually reduce compression efficiency, because keyframes are larger than dependent frames.

Resolution, bitrate, frame rate, and codec selection interact. Raising resolution without raising bitrate can reduce perceived quality. Raising frame rate increases the number of pictures the bitrate must cover. A more efficient codec can offset some of that cost, but only on devices that decode it.

## FFmpeg as a preparation tool

FFmpeg is a command-line tool used to encode, transcode, resize, adjust bitrate, process audio, convert containers, generate poster images, and prepare streaming representations. It belongs to the media preparation pipeline. It is not part of the Next.js runtime, and this collection does not execute it, download it, or create multimedia files.

The following commands are optional references. They assume that FFmpeg is already available in an environment where media preparation is allowed, and that the input files exist there. They are not run as part of this lesson.

```bash
ffmpeg -i source/cabin-presentation.mov -c:v libx264 -c:a aac -movflags +faststart public/videos/cabin-presentation.mp4
```

- `-i source/cabin-presentation.mov` names the input file.
- `-c:v libx264` encodes the video stream with the H.264 encoder provided by that FFmpeg build.
- `-c:a aac` encodes the audio stream as AAC.
- `-movflags +faststart` moves MP4 metadata toward the beginning of the file so playback can start before the whole file has been downloaded.
- The final argument is the output path.

```bash
ffmpeg -i source/lisbon-destination.mov -vf scale=1280:720 -c:v libx264 -b:v 2500k -c:a aac -b:a 128k public/videos/lisbon-destination.mp4
```

- `-vf scale=1280:720` resizes frames to 1280 × 720.
- `-b:v 2500k` requests a video bitrate near 2500 kilobits per second.
- `-b:a 128k` requests an audio bitrate near 128 kilobits per second.

```bash
ffmpeg -i public/videos/lisbon-destination.mp4 -ss 00:00:02 -frames:v 1 public/images/posters/lisbon-destination.jpg
```

- `-ss 00:00:02` seeks to two seconds before extracting a frame.
- `-frames:v 1` writes a single video frame.
- The output is a poster image candidate. It still needs review, cropping, and image optimization before it is used as a poster.

These commands illustrate responsibilities. They do not define a required production recipe, and they do not demonstrate a successful encode.

## Choosing a codec for airline media

A destination video shown on many devices should usually include a widely decodable representation, commonly H.264 video with AAC audio in MP4. A WebM alternative can be offered when the product wants a smaller transfer for browsers that support it. AV1 can be considered when the audience and the preparation pipeline support it, and when encoding cost is acceptable.

A cabin presentation used inside an internal review tool may have a narrower device set. That narrower set can justify a codec that a public booking site should not require.

The most advanced codec is not necessarily the best architectural choice for every application. Compatibility, hardware decoding, preparation cost, licensing, and the need for a fallback can outweigh a smaller file. A public passenger-information video that fails to play is worse than a slightly larger file that plays.

## Advantages and limitations

Separating containers from codecs prevents a common failure: assuming that `.mp4` means the file will play. The limitation of this overview is that real compatibility depends on profiles, levels, and device support that must be verified for the actual files.

## Architectural implications

Format decisions belong to the media pipeline and to the delivery contract. The frontend declares sources, MIME types, and fallbacks. It should not assume that one modern codec can replace a compatibility baseline. Streaming later depends on the same decisions, because each adaptive representation is still an encoded stream inside a container or a segment format that the player must decode.
