# Image optimization fundamentals

Image optimization starts from a simple mismatch. An image file has its own pixel dimensions and its own compressed size. A page displays that image inside a layout box whose size depends on CSS, viewport width, and device density. The browser must download or reuse the file, decode it, and paint it. Optimization is the work of making those facts agree closely enough that the page transfers useful pixels without wasting bandwidth, decoding time, or layout stability.

## What image optimization is

Image optimization is the set of decisions that control which image resource is delivered, how large that resource is in pixels and in bytes, when it is requested, how it is cached, and how the page reserves space for it.

The problem it solves is waste and instability. A destination photograph prepared for a print brochure can be far larger than the card that displays it on a booking page. A hero image discovered late can delay the moment when the main content appears. An image without reserved dimensions can push the rest of the page downward after it loads.

Optimization is therefore both a media problem and a rendering problem. Compression matters. So do layout, loading order, caching, and alternative text.

## Why images often dominate transferred resources

Images are frequently a substantial portion of transferred page resources because photographic content stores a large amount of visual information. HTML, CSS, and JavaScript are text. A single destination photograph can contain more bytes than the markup that describes the page.

Airline interfaces make this visible. A landing page may include a hero photograph, destination cards, aircraft images, promotional banners, and cabin illustrations. Each resource is requested separately. If several of those resources are larger than the layout requires, the page spends network time and decoding time on pixels the traveler never sees at full size.

This does not mean every page is image-heavy. A text-only confirmation can be dominated by other resources. The architectural point is that images deserve explicit delivery decisions because their cost scales with pixels, format, and the number of variants requested.

## Image resolution

Resolution describes how many pixels an image contains. A photograph that is 4000 pixels wide by 2500 pixels tall has more source detail than a photograph that is 800 pixels wide by 500 pixels tall.

Higher resolution can preserve detail when the image is displayed large or on a dense screen. It also increases the amount of data that must be decoded, and usually increases file size. Resolution is useful only to the extent that the display can show that detail.

## Intrinsic image dimensions

Intrinsic dimensions are the natural width and height of the image resource, usually expressed in pixels. For a raster image, they come from the file itself. HTML `width` and `height` attributes communicate those intrinsic dimensions to the browser before or while the image loads.

The browser uses the intrinsic width and height to compute an aspect ratio. That ratio lets layout reserve a box even when CSS later changes the displayed size.

## Rendered dimensions

Rendered dimensions are the CSS width and height of the box in which the image is displayed. A destination card may render an image at 400 CSS pixels wide even when the file is 1600 pixels wide.

Rendered dimensions are a layout result. They depend on the containing element, CSS rules, and the viewport. They do not, by themselves, change which file the browser downloads.

## Aspect ratio

Aspect ratio is the relationship between width and height. An image that is 1600 by 900 has a 16:9 ratio. If layout preserves that ratio, changing the width also determines the height.

Reserving aspect ratio is what keeps a card from collapsing to zero height and then expanding when the image arrives. The CSS `aspect-ratio` property can also reserve a ratio on a container, which is useful when an image fills that container.

## Pixel density and Device Pixel Ratio

A CSS pixel is a layout unit. A physical pixel is a point on the display. Device Pixel Ratio, often abbreviated DPR, describes how many physical pixels correspond to one CSS pixel.

On a display with a device pixel ratio of 1, a 400 CSS pixel slot needs about 400 image pixels across to appear sharp. On a display with a device pixel ratio of 2, the same slot needs about 800 image pixels across. On a denser display, the required resource width grows again.

This is why a correctly sized image is not simply "the CSS width." Density changes the number of source pixels needed for the same layout box.

## File size

File size is the number of bytes in the encoded image resource. It depends on dimensions, format, compression, color information, transparency, and image content.

Two images with the same pixel dimensions can have very different file sizes. A simple logo compresses differently from a detailed photograph. File size is what the network transfers. Pixel dimensions are what the decoder expands into memory.

## Image compression

Compression reduces the encoded representation of an image. Lossless compression preserves the original pixel data exactly, or as exactly as the format allows. Lossy compression discards some visual information to reduce size.

Compression is a trade-off between bytes and visible fidelity. A destination photograph can often tolerate some lossy compression. A logo with sharp edges and flat color is more sensitive to artifacts, and may be better stored as a vector or as a lossless raster.

## Image decoding

Decoding converts the compressed file into pixels the browser can paint. A large image requires more decoded memory than a small image, even if CSS displays both in the same box.

Decoding cost is one reason an oversized image is expensive after the download finishes. The browser may decode far more pixels than the rendered box can show, then scale the result down.

## Browser resource discovery

The browser discovers image resources while parsing HTML, and also through CSS when a background image is used. A preload link can make discovery earlier than the moment the parser reaches the image element.

Discovery timing matters because a resource that is found late starts loading late. An image referenced only after client-side JavaScript runs is usually discovered later than an image present in the initial HTML.

## Network latency and bandwidth

Latency is the time required to start receiving a response. Bandwidth is the rate at which bytes can arrive after that.

A small image on a high-latency connection can still take noticeable time to begin. A large image on a limited connection takes longer to finish. Image delivery decisions affect both: fewer bytes help bandwidth-limited transfers, and earlier discovery helps when latency would otherwise delay the start.

## Browser caching

A browser cache can store an image response and reuse it later. Reuse depends on the response headers, the URL, and whether the cached entry is still fresh.

Caching changes the cost of a repeated visit. It does not remove the cost of the first request, and it does not make an oversized first download appropriate. Cache behavior is part of delivery, not a substitute for suitable dimensions and compression.

## Image rendering

After decoding, the browser paints the image into its layout box. CSS can scale, crop, or contain the image. `object-fit: cover` fills the box and may crop. `object-fit: contain` shows the whole image and may leave empty space.

Painting is the visible result. The earlier stages determine whether that result appears quickly, sharply, and without moving neighboring content.

## Why a large image in a small container wastes resources

Transferring a large image to display it inside a small container wastes bandwidth because the extra pixels still travel across the network. It wastes decoding resources because the browser still expands those pixels before scaling them down.

Consider an airline destination card whose image slot is 400 CSS pixels wide. If the page transfers a 4000-pixel-wide photograph, most of the downloaded detail is discarded during display. The traveler sees the card. The network and the decoder still process the larger resource.

The waste grows with device density only up to the point where extra pixels improve sharpness. Beyond that point, additional source pixels do not improve the displayed card.

## Dimensions, CSS dimensions, file size, and quality

These four quantities are often confused.

**Image dimensions** are the pixel width and height of the resource.

**CSS dimensions** are the layout width and height of the displayed box.

**File size** is the encoded byte length of the resource.

**Image quality** is the visual fidelity remaining after encoding, often influenced by an encoder quality setting.

Changing CSS width and height does not automatically reduce the number of bytes transferred. A stylesheet can display a 4000-pixel photograph inside a 400-pixel card. The browser still requests the resource named by the image markup, unless responsive candidates or an optimizer provide a smaller resource.

Quality is also independent of CSS size. A highly compressed image can be displayed large and look soft. A lightly compressed image can be displayed small and still transfer more bytes than necessary.

## Conceptual browser pipeline

```text
HTML parsing
    |
    v
Image resource discovery
    |
    v
Resource candidate selection
    |
    v
Network request or cache lookup
    |
    v
Image decoding
    |
    v
Layout and painting
```

**HTML parsing.** The browser reads the document and builds the structures it needs to display the page. Image elements and their attributes become known during this process, or later if script inserts them.

**Image resource discovery.** The browser finds the image URL, and any `srcset`, `sizes`, or preload information associated with it. Discovery is what makes a request possible.

**Resource candidate selection.** If several candidates exist, the browser chooses one. The choice can consider the declared slot size, device pixel ratio, available candidates, and browser conditions. A single `src` has only one candidate.

**Network request or cache lookup.** The browser requests the selected resource, or reuses a cached response when the cache rules allow it. The response body is the encoded image.

**Image decoding.** The browser decodes the encoded bytes into pixels. Decoding work depends on format, dimensions, and device capability.

**Layout and painting.** Layout places the image box. Painting draws the decoded image into that box, after CSS sizing and fitting rules are applied.

Browsers may overlap these operations. Parsing can continue while an earlier image downloads. Decoding can happen off the critical path of other work. The diagram represents conceptual responsibilities rather than a strictly sequential browser implementation.

## Images and the critical rendering path

The critical rendering path is the sequence that produces the first meaningful display of the page. HTML must arrive and be parsed. CSS can block rendering until it is available. Images are usually not required before the first paint, but a large visible image can determine when the main content is considered painted.

An image in the initial viewport can become part of what the user waits to see. An image below the fold can wait without delaying that first meaningful view, provided layout space is reserved.

Images also interact with other critical resources. A hero image, a stylesheet, a font, and the JavaScript needed for the page can compete for bandwidth. Making every image urgent does not make the page faster. It can delay the resources that rendering actually needs first.

## Core Web Vitals

Core Web Vitals are user-centric metrics for loading, interactivity, and visual stability.

### Largest Contentful Paint

Largest Contentful Paint, or LCP, reports the render time of the largest image, text block, or video visible in the viewport, relative to when the page starts loading. A good LCP is **2.5 seconds or less**.

A large hero image on an airline landing page is a common LCP candidate. The metric is concerned with when that main content is rendered, not merely with when the image request finishes.

### Cumulative Layout Shift

Cumulative Layout Shift, or CLS, measures unexpected layout movement. A good CLS is **0.1 or less**.

Images contribute to layout shift when the page does not reserve their space. If an image has no intrinsic dimensions and no sized container, surrounding content can move when the image arrives.

### Interaction to Next Paint

Interaction to Next Paint, or INP, measures responsiveness to user interactions. A good INP is **200 milliseconds or less**.

Images do not define INP directly. Excessive image processing or decoding can occupy the main thread and indirectly influence responsiveness, especially if large images decode while the traveler is interacting with search or booking controls.

### Percentile evaluation

Core Web Vitals are evaluated using the **75th percentile** of relevant page visits. A page is assessed by whether most visits, specifically that percentile, meet the recommended thresholds. A single fast laboratory load does not describe the experience of most users.

### Field measurements and laboratory measurements

Field measurements come from real visits. They reflect actual devices, networks, caches, and interactions.

Laboratory measurements come from a controlled tool run. They are useful for diagnosis during development, but they do not replace field data. Lighthouse can measure LCP and CLS in the lab. It cannot measure INP directly because a laboratory run has no user input; Total Blocking Time is used as a related laboratory signal.

Optimizing images does not automatically improve every Core Web Vital. An image change helps when images are responsible for the observed problem. A slow server response, a blocking script, or an unrelated layout shift can remain after image delivery improves.

## LCP subparts

LCP can be divided into four subparts that together make up the full LCP time.

**Time to First Byte.** The time from navigation start until the browser receives the first byte of the HTML document. A slow document response delays everything that follows, including image discovery.

**Resource load delay.** The time between Time to First Byte and the start of the LCP resource load. If the hero image is discovered late, this delay grows even when the image itself is small.

**Resource load duration.** The time spent loading the LCP resource. File size, bandwidth, latency, and cache state all affect this duration.

**Element render delay.** The time between the end of the LCP resource load and the rendering of the LCP element. Decoding, render-blocking work, or delayed painting can extend this delay.

Reducing image file size alone may not solve an LCP problem. A smaller file can shorten resource load duration. If the image is discovered late, or if rendering waits on other work, the saved time may not appear as a better LCP. The subparts need to be considered together.

## Airline landing page example

Consider a landing page for a fictional carrier, Northstar Air. The first viewport contains a heading, a search form, and a large coastal photograph. Below that, destination cards show Lisbon, Porto, and Faro.

The hero photograph is a likely LCP candidate because it occupies a large part of the initial viewport. If that photograph is discovered only after other scripts run, resource load delay increases. If it is transferred at a much larger size than the viewport needs, resource load duration increases. If the hero container has no reserved height, the search form can move when the photograph arrives, which contributes to layout shift.

The destination cards are not all needed for the first paint if they sit below the initial viewport. They still need reserved dimensions, appropriate candidates, and alternative text.

## Conceptual comparison

The following comparison is conceptual. It is not a measured result.

An unoptimized destination image might be a 4000 by 2500 photograph displayed inside a card about 400 CSS pixels wide. The browser would transfer and decode the large source, then scale it into the card. The extra pixels would not improve the card once the display already has enough detail for its density.

An appropriately sized and compressed image for the same card would provide candidates closer to the rendered slot and the device pixel ratio, using a format and compression level suitable for a photograph. The card would still reserve its aspect ratio, and the alternative text would still describe the destination.

The second approach reduces unnecessary transfer and decoding. Whether it improves a particular page's LCP depends on whether that image is on the LCP path and on the other subparts of that page.

## Illustrative calculation

The following numbers are an **illustrative calculation**, not a measured result.

Suppose a destination card image slot is 400 CSS pixels wide and the device pixel ratio is 2. A conceptual target resource width is:

```text
400 CSS pixels × 2 = 800 pixels
```

If a source image is 4000 pixels wide, the illustrative ratio of source width to target width is:

```text
4000 / 800 = 5
```

That ratio describes unused width. It does not predict transferred bytes, because compression and content also affect file size. It only shows why matching resource width to the display slot is a useful design goal.

## Advantages and limitations

Appropriate image optimization reduces unnecessary transfer, decoding, and layout instability. It also makes image behavior more predictable across devices.

The limitation is that image work cannot compensate for every performance problem. Source quality, layout, caching, and infrastructure still decide the result. Over-compression can damage photographs and logos. Over-prioritizing images can delay other critical resources.

## Architectural implications

Treat image delivery as a pipeline with separate owners: content producers choose sources, the application declares layout and loading intent, the optimizer or CDN produces variants, caches store those variants, and the browser selects and paints them.

The next chapter explains how the Next.js Image component participates in that pipeline, and which responsibilities remain with the browser.
