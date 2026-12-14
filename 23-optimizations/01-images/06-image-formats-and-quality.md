# Image formats and quality

Format and quality decide how image information is stored, how much of it can be discarded, and how the browser reconstructs the picture. The right choice depends on the content. A destination photograph, an airline logo, and an animated diagram do not have the same requirements.

## Raster graphics

A raster image stores a grid of pixels. Photographs, screenshots, and many illustrations are raster images. Scaling a raster image beyond its available pixels reduces sharpness. Delivering more pixels than the display can use increases transfer and decoding cost.

## Vector graphics

A vector image stores shapes, paths, and fills rather than a fixed pixel grid. It can scale without the same loss of sharpness. Logos, icons, and simple diagrams are typical vector content.

Vector graphics are not a substitute for photographs. A detailed destination scene is not practical as a set of paths.

## Lossy and lossless compression

Lossy compression reduces size by discarding some visual information. It is common for photographs, where small losses can be acceptable.

Lossless compression reduces size without discarding the original pixel values. It is useful when edges, flat colors, or exact reproduction matter.

The choice is about content and required fidelity. Lossy encoding is not automatically better because it is smaller. Lossless encoding is not automatically better because it is exact.

## Transparency, animation, and color

Transparency allows parts of an image to show the background behind it. Logos often need transparency. JPEG does not provide transparency. PNG, WebP, AVIF, GIF, and SVG can.

Animation stores multiple frames. It increases size and decoding work. A large animated image can be expensive compared with a static photograph or a video designed for motion.

Color information affects both appearance and size. Photographs use a wide range of colors. Logos often use few colors and sharp boundaries. Format choice should respect those characteristics.

## Compression efficiency, encoding cost, and decoding cost

Compression efficiency is how small the encoded result is for a given visual result. Encoding cost is the work required to produce that result. Decoding cost is the work required to display it.

A format that produces smaller files may take longer to encode. That trade-off matters for on-demand optimization, where the first request may wait for encoding, and later requests can reuse a cached result.

This collection does not report measured compression ratios or encoding times as results of its own. Where official documentation describes a general comparison, that comparison is identified as documentation guidance rather than a measurement from this repository.

## JPEG

JPEG is a lossy raster format commonly used for photographs. It handles continuous tone well and does not support transparency.

Quality settings control how much information is discarded. Higher quality usually means a larger file. Lower quality reduces size and can introduce blocking, ringing, or softened detail.

Use JPEG when a photographic source must remain widely compatible, or when the source photograph is already stored as JPEG and will be transformed later by an optimizer.

## PNG

PNG is a lossless raster format with transparency support. It is suitable for graphics, screenshots, and images with sharp edges or flat color.

PNG files can be large for photographic content, because lossless encoding does not discard photographic detail. A destination photograph stored as PNG is often larger than necessary.

Use PNG for raster logos or graphics that need transparency and exact edges, when a vector format is not available.

## WebP

WebP supports lossy and lossless modes, and it supports transparency. Modern browsers support it widely. It is a general web format for photographs and graphics.

Next.js uses WebP as the default configured optimization format. That default does not mean every source image is always converted to WebP. Negotiation, animation, and configuration all affect the output.

## AVIF

AVIF can provide efficient compression and supports modern image features such as transparency. Encoding is more complex than older formats. Browser support is broad in current browsers and should still be considered when a fallback is required.

Next.js documentation states that AVIF generally takes longer to encode than WebP and can produce smaller output. That statement is official guidance, not a benchmark from this collection. The first request for an AVIF variant may therefore take longer to produce, while later cached requests reuse the stored result.

AVIF is optional in Next.js image configuration. Enabling it adds another output format and, when multiple formats are cached, additional storage.

## SVG

SVG is a vector format. It scales cleanly and is appropriate for airline logos and icons. Raster resizing is generally unnecessary, because the browser can draw the vector at the required size.

SVG is also a document format. It can contain script and other active content. Untrusted SVG must not be treated as a harmless raster image. Next.js does not resize or compress SVG through the optimizer. Sources ending in `.svg` are served unoptimized automatically. The security chapter explains why SVG optimization is restricted by default.

## GIF

GIF supports animation and transparency, with a limited color representation. It is often inefficient for large animations. A short decorative animation may still appear as GIF in older content. New photographic animation is usually better served by a format or media type designed for that purpose.

Animated sources may bypass format conversion. Next.js documentation states that if the source image is animated, the optimizer uses the original format.

## Format selection depends on content

No format is universally superior. A photograph benefits from lossy photographic encoding. A logo benefits from vector scaling or lossless edges. An image that needs transparency cannot use JPEG without losing that transparency. An animated image has different constraints from a still image.

Choose the source format from the content, then let optimization produce a suitable delivery format when that transformation is appropriate.

## Next.js image formats

### images.formats

`images.formats` lists the output formats the optimizer may produce. The default is `['image/webp']`.

AVIF can be enabled by configuration. A common combined list is `['image/avif', 'image/webp']`, which prefers AVIF when the browser supports it and falls back to WebP.

### Accept header negotiation

The optimizer reads the request `Accept` header to determine which formats the browser supports. If more than one configured format matches, the first match in the array is used. Array order therefore matters.

If no configured format matches, the original image format is used. Animated sources also keep the original format.

### Fallback behavior

Fallback is part of negotiation. A browser that does not advertise a configured format receives another configured format or the original format. The application does not need to assume that every visitor receives the first configured format.

### Optimization may be bypassed

Optimization may be bypassed when `unoptimized` is set, when a custom loader sends the browser to another service, when the source is an SVG handled as unoptimized, or when negotiation keeps the original format. Not every source image is converted to WebP or AVIF.

### Cache storage for additional formats

When multiple formats are enabled, Next.js caches each format separately. Supporting both AVIF and WebP increases storage compared with a single output format, because variants may be stored for different browser support.

### Proxies and CDNs

If a proxy or CDN sits in front of Next.js, it must forward the `Accept` header for image optimization requests. If that header is dropped or normalized incorrectly, format negotiation can choose the wrong output or fail to vary the cache by format.

## Image quality

### The quality prop

`quality` sets the encoder quality used for the optimized image. The default is 75. Higher values generally increase file size and visual fidelity. Lower values reduce size and may reduce sharpness.

### Encoder quality settings

An encoder quality value is an instruction to that encoder. It is not a universal visual score. A quality of 75 in one format is not directly comparable to a quality of 75 in another format.

### Compression trade-offs and visual artifacts

Compression can introduce artifacts: block edges in photographs, banding in gradients, or blurred detail in fine textures. Destination photographs can tolerate moderate compression more readily than a logo with sharp lettering.

### Source image quality

Optimization cannot restore detail that the source never had. If the original image is already low quality, a high quality setting can increase file size without improving appearance.

### Diminishing returns

Increasing quality beyond the point where differences are visible adds bytes with little visual benefit. The useful quality is the lowest setting that preserves the required appearance for that content.

### Resolution and quality

Resolution is the number of pixels. Quality is the fidelity of the encoded pixels. An image can be large and heavily compressed, or small and lightly compressed. Both dimensions and quality affect the result, and they solve different problems.

## Next.js 16 quality requirements

`images.qualities` defaults to `[75]`. The allowlist exists because unrestricted quality values would let requests create more optimized variants than the application intended.

Allowed quality values can be configured. For example, `qualities: [50, 75, 100]` permits those three values.

If a component requests a quality that is not in the allowlist, Next.js coerces it to the closest allowed value. With `qualities: [50, 75, 100]`, a requested quality of 80 is served as 75. Development logs a warning in that case.

A direct Image Optimization API request with a disallowed quality is rejected with `400`. Component coercion and direct API rejection are different behaviors.

Examples in this collection omit custom quality values, or rely on the default of 75. A custom quality should be used only after that value is added to the allowlist. This collection does not modify configuration.

## Airline scenarios

### Destination photographs

Destination photographs are continuous-tone images. A JPEG or WebP source is appropriate. The optimizer can deliver WebP by default, or AVIF if that format is configured and accepted. Quality should preserve the scene without retaining unused source detail. Responsive widths matter as much as format.

### Airline logos

Airline logos are usually vector artwork or small raster marks with transparency. SVG is appropriate when the asset is trusted. Raster resizing is generally unnecessary for SVG. A PNG logo can be used when a raster file is required. Aggressive lossy compression can damage lettering and edges.

### Aircraft photographs

Aircraft photographs behave like other photographs. They need suitable dimensions, photographic compression, and alternative text that identifies the aircraft when the image conveys that information. They are often below the first view and can load lazily.

### Cabin class illustrations

Cabin illustrations may be photographs or designed graphics. A photograph of a cabin can use photographic encoding. A flat illustration with text and sharp shapes may need lossless encoding or a vector source so labels remain readable. Text inside an image should also be available outside the image.

### Promotional banners

Promotional banners often combine photography and graphic design. If the banner contains important text, that text should remain readable after compression, and the same information should be available as real text. Banners are frequently LCP candidates on campaign pages, so format and size should serve the first view without unnecessary bytes.

## Advantages and limitations

Suitable formats and quality settings reduce transfer while preserving the appearance the content needs. Modern formats can improve delivery when browsers support them and caches can store the variants.

The limitation is that format conversion is not free. Encoding costs time on a cache miss. Additional formats increase storage. Quality values are not interchangeable across formats. Unsafe SVG handling is a security problem, not only a format choice.

## Architectural implications

Define format policy by content type. Keep logos as trusted vectors where possible. Allow photographic optimization for destination and aircraft images. Add output formats only when the storage and encoding trade-off is acceptable. Keep quality allowlists small and intentional.

The next chapter explains how loaders generate URLs and how optimized variants are cached.
