# Video fundamentals

Digital video is a sequence of still pictures, called frames, presented quickly enough that the viewer perceives motion, usually together with synchronized audio. A web application does not receive that sequence as raw pictures. It receives a compressed file or a sequence of media segments, then asks the browser to buffer, decode, and display the result.

This chapter starts from those first principles because later decisions about formats, loading, and streaming depend on them. The primary example is an airline promotional video for a coastal route. The same terms apply to a cabin presentation or a destination film.

## What digital video is

A digital video stores pictures and, usually, sound as data that a decoder can reconstruct over time. The pictures are not independent photographs in the file that the browser downloads. An encoder has already described them in a compressed form. The player must reconstruct frames in order, keep them synchronized with audio, and present them at the intended rate.

That process solves a practical problem. Uncompressed video is too large to store and too large to transfer for ordinary web delivery. Compression makes delivery possible, at the cost of processing and of some loss of detail.

## Frames, frame rate, and perceived motion

A **frame** is one picture in the sequence. **Frame rate**, measured in frames per second, is how many of those pictures are intended to appear each second. A higher frame rate can make motion look smoother. It also gives the encoder more pictures to represent, which usually increases the bitrate needed for comparable quality, or reduces quality if the bitrate stays the same.

Frame rate and perceived motion are related, but they are not the only factors. A 24-frame promotional shot with stable camera movement can look acceptable. A fast pan across an airport terminal at the same rate can look less smooth. Increasing frame rate does not repair blur, compression artifacts, or a bitrate that is too low for the content.

## Resolution, pixel dimensions, and aspect ratio

**Resolution** describes how many pixels make up a frame. **Pixel dimensions** are the width and height, such as 1280 × 720. **Aspect ratio** is the relationship between those dimensions. A 16:9 frame is wider than it is tall. A vertical passenger-information clip may use a different ratio.

Common labels describe vertical resolution more than they describe a complete size:

| Label | Typical vertical size | What the label does not guarantee |
| --- | --- | --- |
| 360p | 360 pixels | A single width. A 16:9 frame is often 640 × 360, but other ratios exist. |
| 480p | 480 pixels | The same width on every source. |
| 720p | 720 pixels | That the file is actually sharper than a well-encoded 480p file. |
| 1080p | 1080 pixels | That every device can decode it efficiently. |
| 1440p | 1440 pixels | That the display can show the extra detail. |
| 2160p | 2160 pixels, often called 4K in consumer delivery | That the bitrate, codec, or network can support it. |

These labels primarily describe vertical resolution. They do not universally determine the complete video dimensions. A 1080p label on a 4:3 cabin recording does not mean the same pixel count as a 16:9 promotional film.

Higher resolution does not automatically guarantee better perceived quality. A 1080p file encoded at a bitrate that is too low can look blockier than a 720p file encoded with enough bits for its detail. A large frame displayed in a small card still transfers the large representation if that is the file the browser requested. Display size, source detail, codec, and bitrate all affect what the passenger sees.

## Duration, bitrate, and transferred data

**Duration** is the length of the presentation in time. **Bitrate** is the amount of data used to represent one second of media, commonly expressed in bits per second. Video bitrate and audio bitrate are separate contributions. A promotional video can have a 4 Mbps video stream and a 128 Kbps audio stream.

Bitrate requirements depend on:

- **Content complexity.** A still cabin interior compresses more easily than a crowded terminal with moving people and changing light.
- **Codec efficiency.** A more efficient codec can represent similar perceived quality with fewer bits, if the device can decode it.
- **Frame rate.** More frames per second usually need more data for comparable quality.
- **Resolution.** More pixels usually need more data, unless the content is simple or the encoder discards detail.
- **Encoder configuration.** Quality targets, rate control, and keyframe placement change the result.

Network **bandwidth** is the capacity available to transfer data. Network **latency** is the delay before a request starts returning useful data. A high-bandwidth connection can still start slowly if each manifest, segment, or range request waits on latency. A low-bandwidth connection may be unable to sustain the bitrate of the selected representation, which is why adaptive streaming later offers several representations.

## Compression, encoding, and decoding

**Compression** reduces the amount of data needed to represent the pictures and sound. Most web video uses lossy compression: some information is discarded so the file can be smaller. The discarded detail is the reason a low bitrate can produce blocks, banding, or smeared motion.

**Encoding** converts source pictures and audio into a compressed representation. **Decoding** reverses that process far enough for the device to display frames and play sound. Encoding is usually done before delivery, by production tools or a media pipeline. Decoding happens on the viewer's device during playback.

Encoding complexity and processing cost rise when the codec, resolution, frame rate, or quality target demands more analysis. Decoding complexity and device capabilities determine whether playback stays smooth. A phone may decode H.264 in hardware and struggle with a codec or profile that has no hardware path on that device. Hardware-accelerated encoding and decoding use dedicated media hardware. Software decoding uses the general processor. Software decoding can be correct and still consume more power, more CPU time, and more battery.

## Containers and codecs

A **codec** defines how a video or audio stream is compressed. A **container** is the file format that organizes encoded streams, timing information, and metadata. MP4 and WebM are containers. H.264 and VP9 are video codecs. A filename extension identifies the container only loosely. It does not identify every stream inside the file.

Chapter 4 separates these ideas in more detail. The important relationship here is that the browser must understand both the container and the codecs before playback can succeed.

## Buffering and playback

**Buffering** is the act of receiving and holding media data before and during playback. The player starts when it has enough data to begin, then continues requesting more data so the buffer does not empty. If the network cannot keep up, playback pauses to wait. That pause is a buffering event, sometimes called rebuffering after playback has already started.

**Playback** is the presentation of decoded frames and audio. It can be started by the user through native controls, or requested by script. Browser autoplay policy can refuse a scripted start. Playback also includes seeking, pausing, and ending.

## Bits, bytes, and an illustrative size calculation

A **bit** is the smallest unit of the bitrate measurement. A **byte** is 8 bits. File sizes are usually discussed in bytes, while bitrates are discussed in bits per second. The conversion is required before a bitrate can be compared with a file size.

The following calculation is illustrative. It is not a measurement of an encoded airline file.

- Video bitrate: 4 Mbps, interpreted here as 4,000,000 bits per second.
- Audio bitrate: 128 Kbps, interpreted here as 128,000 bits per second.
- Duration: 120 seconds.

Combined bitrate:

```text
4,000,000 + 128,000 = 4,128,000 bits per second
```

Total bits for the duration:

```text
4,128,000 × 120 = 495,360,000 bits
```

Approximate payload in bytes:

```text
495,360,000 / 8 = 61,920,000 bytes
```

Decimal megabytes, using 1,000,000 bytes per megabyte:

```text
61,920,000 / 1,000,000 = 61.92 MB
```

Binary mebibytes, using 1,048,576 bytes per mebibyte:

```text
61,920,000 / 1,048,576 ≈ 59.05 MiB
```

Audio contributes because the file carries both streams. Leaving audio out would understate the payload. The result is approximate because it treats the bitrates as constant averages. Variable bitrate encoding changes the number of bits used from moment to moment, so the final size follows the actual encoded data rather than a single nominal rate. Container overhead also contributes: timing information, indexes, and metadata occupy bytes that are not part of the raw video or audio bitrate. The calculation therefore estimates the media payload. It does not predict an exact file size.

## Constant bitrate, variable bitrate, and constant quality

**Constant bitrate** encoding tries to keep the data rate near a chosen value. The size is more predictable. Complex scenes may receive fewer bits than they need, and simple scenes may receive more than they need.

**Variable bitrate** encoding spends more bits on complex scenes and fewer on simple scenes. The final size depends on the content. A destination film with long static shots and short busy shots will not use bits evenly.

**Constant quality** approaches ask the encoder to keep a quality target and let the bitrate vary. The output size is then a consequence of the content and the quality setting, not a size chosen in advance.

None of these modes is universally correct. A storage estimate for a catalog of destination videos is easier with a known rate. A quality-sensitive promotional film may prefer variable rate or constant quality, provided the delivery path can handle the resulting peaks.

## Video processing pipeline

```text
Original video
    |
    v
Encoding or transcoding
    |
    v
Compressed multimedia representation
    |
    v
Storage
    |
    v
Network delivery
    |
    v
Browser buffering and decoding
    |
    v
Video playback
```

The sequence is conceptual. A production pipeline may add review, captioning, poster extraction, and several derived representations.

1. **Original video.** The camera master or the file received from a production team. It is usually too large, and sometimes in a format that browsers should not receive directly.
2. **Encoding or transcoding.** Encoding creates a compressed representation from source pictures and audio. Transcoding typically converts an already encoded source into another representation, for example a different codec, resolution, or bitrate. Both stages decide quality, compatibility, and later delivery cost.
3. **Compressed multimedia representation.** The result is one or more files or segment sets. A progressive MP4 is one representation. Adaptive streaming usually prepares several representations.
4. **Storage.** The representations are stored where the delivery system can read them. That may be application storage, object storage, or a managed video service.
5. **Network delivery.** An origin, object store, or CDN sends the bytes. Progressive files may be requested in ranges. Streaming players request manifests and segments.
6. **Browser buffering and decoding.** The browser or a player library receives data, buffers it, and decodes it according to device capability.
7. **Video playback.** Frames appear in the page. The user may pause, seek, or enable captions. The application may observe errors and readiness through media events.

Each stage has its own owner. A frontend component can choose when to request media and how to present it. It cannot replace encoding, storage policy, or decoder support.

## Relationship with image optimization

The Images collection showed that a still image has intrinsic dimensions, a transferred size, and a displayed size. Video has those concerns and several more: duration, audio, codec compatibility, buffering, seeking, and often multiple quality levels. A poster image can reuse image optimization. The video itself is not optimized by `next/image`.

An airline promotional video therefore introduces architectural concerns beyond image optimization. Someone must decide where the file lives, which codecs are offered, whether the page should load the video before the passenger asks for it, and whether one progressive file is enough for the networks the audience uses.

## Advantages and limitations

Understanding these fundamentals makes later choices explainable. A team can reject a 2160p hero video for a mobile card because resolution, bitrate, and display size are different decisions. The limitation is that these relationships describe tendencies. They do not replace inspection of a real encoded file, and this lesson does not measure one.

## Architectural implications

Video architecture starts before the React tree. Source quality, encoding choices, and storage location determine what the browser can request. Loading strategy then decides when that request happens. Playback quality depends on the device as well as the network. Treating video as "an image that moves" hides the pipeline that actually determines whether a passenger can watch a destination presentation without stalling the page.
