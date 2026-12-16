# Browser font loading

A browser does not paint a web font merely because a stylesheet names it. It has to match a face, discover a resource, obtain the bytes, decode them, shape the text, and lay it out. Font loading sits on the critical path when the text is the largest content on the page, and it sits off to the side when the page can use a fallback until the preferred face arrives.

This chapter explains that browser behavior. The diagrams are conceptual. Browsers overlap parsing, fetching, and rendering, and they apply their own policies.

## From document to painted text

```text
HTML and CSS
    |
    v
Browser identifies a required font face
    |
    v
Font resource discovery
    |
    v
Cache lookup or network request
    |
    v
Font decoding and validation
    |
    v
Text shaping and layout
    |
    v
Text painting
```

1. **HTML and CSS.** The parser builds the document and the CSS Object Model. A `font-family` declaration and an `@font-face` rule are not yet a download.
2. **The browser identifies a required font face.** Font matching compares the requested family, weight, style, and stretch with the faces it knows about, including system fonts and declared web fonts.
3. **Font resource discovery.** If the matched face points at a URL, the browser can schedule that URL. Discovery often happens from CSS, which is why a font can be found later than an image that appears directly in HTML.
4. **Cache lookup or network request.** A cached face can be reused. Otherwise the browser requests it. The HTTP cache, not the React tree, owns that reuse.
5. **Font decoding and validation.** The browser checks that the file is a usable font and prepares it for shaping. A corrupt or rejected file does not become the requested face.
6. **Text shaping and layout.** Characters become positioned glyphs. Widths and line breaks depend on the metrics of the face that is actually used.
7. **Text painting.** The glyphs are drawn. A later swap to the preferred face can paint again and can move layout.

Declaring a font face does not necessarily download every associated resource immediately. The browser considers whether the face is used, whether the characters on the page fall inside the face's Unicode range, how font matching ranked that face, and whether a preload asked for the file early. An unused weight can remain unrequested. A face whose Unicode range does not intersect the text can also remain unrequested. A preload can request a file before rendering would have discovered it, which is useful only when that file will actually be used.

## The `@font-face` rule

`@font-face` declares a face and the resource that supplies it. The declarations inside it are **descriptors**. They describe the face. CSS **properties** such as `font-weight` on a paragraph request a face. The descriptors and the properties meet during font matching.

The following declaration uses hypothetical files. They must exist before anyone integrates the example. This collection does not create them, and it does not ship this rule in a standalone CSS file that would point at missing binaries.

```css
@font-face {
  font-family: "Application Sans";
  src:
    local("Application Sans Regular"),
    url("/fonts/application-sans-regular.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
  unicode-range: U+0000-00FF;
  size-adjust: 100%;
  ascent-override: 90%;
  descent-override: 20%;
  line-gap-override: 0%;
}
```

`font-family` names the family this face belongs to. `src` lists sources. `font-weight` and `font-style` describe the face so a request for regular text can match it. `font-stretch`, and the newer `font-width` name where supported, describes width. `font-display` controls the loading timeline. `unicode-range` limits the face to code points, which lets the browser skip the file when the text does not need those characters. `size-adjust`, `ascent-override`, `descent-override`, and `line-gap-override` override metrics used for layout. The percentages in this example are hypothetical. They are not measured values for a real family.

`local()` asks for a font already installed on the device. `url()` points at a resource. `format()` tells the browser what kind of resource the URL is, so it can skip a format it cannot use. The browser walks the source list and chooses the first source it can use. A local source that exists on a designer's laptop and not on a customer's phone produces different rendering. That is why a branded UI usually supplies a `url()` source rather than depending on `local()` for consistency. `local()` remains useful when an installed face is an intentional fallback and visual differences are acceptable.

## Matching and fallback chains

```css
.checkout-title {
  font-family: "Application Sans", Arial, sans-serif;
}
```

The browser tries `Application Sans` first. If that family is not available, it tries Arial. If Arial is not available, it uses the browser's `sans-serif` mapping. Within a family it still has to match weight and style. A request for weight 700 can select a bold face of Application Sans, or a nearby face if bold was never declared.

Fallback can happen for individual characters. A sans-serif face that covers English labels may lack a glyph in a passenger name. The browser can pull that glyph from the next font that has it. The line then mixes metrics from more than one font. Text width, line height, wrapping, and vertical alignment can all change. Two families that look similar at a glance can still move a checkout total when one replaces the other.

## Invisible text and unstyled text

**Flash of Invisible Text**, or FOIT, means the browser has a custom face in mind and does not paint the text, or paints it invisibly, while waiting for that face. The layout may already reserve space. The words are not readable yet.

```text
Initial rendering
    |
    v
Text is invisible while the preferred face loads
    |
    v
Preferred face arrives
    |
    v
Text paints in the preferred face
```

FOIT protects the page from a visible font change. It also hides the content. On a slow network, a checkout button label that stays invisible is a functional problem, not only a visual one.

**Flash of Unstyled Text**, or FOUT, means the browser paints with a fallback face and later swaps to the preferred face.

```text
Initial rendering
    |
    v
Text paints in a fallback face
    |
    v
Preferred face arrives and replaces the fallback
    |
    v
Layout may move if the metrics differ
```

FOUT keeps text readable. The swap can change widths and line breaks, which is the layout-stability cost. Neither behavior is unavoidable for every web font. A system font stack does not wait for a download. A face that is already cached can paint without a flash. `font-display` and fallback metric overrides change the trade-off. They do not repeal the time required to download a missing file.

## `font-display`

The font display timeline starts when the browser attempts to use a downloaded face. MDN describes three periods:

- **Font block period.** If the face is not loaded, text that wants it renders with an invisible fallback. If the face loads during this period, it is used.
- **Font swap period.** If the face is not loaded, text renders with a visible fallback. If the face loads during this period, it replaces the fallback.
- **Font failure period.** If the face is still not loaded, the browser treats the load as failed and keeps the fallback.

MDN describes the values in those terms, not as a universal number of milliseconds. Firefox even exposes preferences for the short and extremely small periods. Other browsers apply their own policies. Timing numbers in articles are estimates, not guarantees.

| Value | If the font is already available | While it loads | Visible fallback | Late swap | Useful when |
| --- | --- | --- | --- | --- | --- |
| `auto` | The face is used. | The user agent chooses the strategy. | Depends on the browser. | Depends on the browser. | You intentionally defer to the browser and accept differences. |
| `block` | The face is used. | Short block period, then the face may still swap in later because the swap period is infinite. | Invisible during the block period. | Permitted. | A short, controlled wait is acceptable and a late swap is desired. Hiding text has an obvious reading cost. |
| `swap` | The face is used. | Extremely small block period, then a visible fallback. Swap period is infinite. | Yes, after the brief block period. | Permitted whenever the face arrives. | Product UI where text must be readable and the preferred face should still replace the fallback. This is the `next/font` default. |
| `fallback` | The face is used. | Extremely small block period and a short swap period. | Yes. | Only if the face arrives during the short swap period. After that, the page keeps the fallback for that view. | Interfaces that would rather stay stable than swap late. |
| `optional` | The face is used. | Extremely small block period and no swap period. | The browser may use the fallback for the view if the face is not ready. | A late substitution is not the goal. The face may be cached for a later view. | Non-critical branding, or a slow connection where a late shift is worse than keeping the fallback. |

`swap` favors eventual use of the brand face. `optional` favors the current view staying put. A critical checkout label and a decorative campaign wordmark do not have to share one value.

## Metric adjustment

`size-adjust` scales the fallback so its overall size is closer to the preferred face. `ascent-override`, `descent-override`, and `line-gap-override` replace vertical metrics that contribute to the line box. Used on a fallback face, they can make the fallback occupy a similar block of space to the web font. When the web font swaps in, line breaks and vertical positions are more likely to stay still.

```css
@font-face {
  font-family: "Application Sans Fallback";
  src: local("Arial");
  size-adjust: 105%;
  ascent-override: 92%;
  descent-override: 22%;
  line-gap-override: 0%;
}
```

These numbers are hypothetical. They are not measured metrics for Arial or for any brand face. Copying them into production would not match a real font.

Metric adjustment can reduce layout shifts. It cannot guarantee that every line wraps identically, because glyph widths still differ. A long German destination name and a short English label will not move by the same amount. Override values that are wrong can make the fallback worse than an unadjusted system font.

## Preloading

```html
<link
  rel="preload"
  href="/fonts/application-sans-regular.woff2"
  as="font"
  type="font/woff2"
  crossorigin
/>
```

Preload tells the browser about a resource before normal discovery. The `as="font"` destination sets the request type. The MIME type lets the browser skip a format it does not support. The URL must match the URL the stylesheet later requests. A preload that does not match is a wasted early request.

Font fetches use anonymous CORS mode. MDN states that a font preload needs the `crossorigin` attribute so the preload's mode matches the later font request, including when the font is same-origin. Without that match, the browser can download the file twice or fail to reuse the preloaded response.

**Preload** fetches a specific resource. **Preconnect** opens an early connection to an origin. **DNS prefetch** resolves a hostname. Normal discovery waits until CSS matching finds the face. Preconnect and DNS prefetch do not download the font. They are relevant when the font host is a different origin. A self-hosted font on the page origin usually does not need a separate font preconnect.

Preloading every font is not recommended. Each preload competes with CSS, scripts, images, and other fonts. The Images and Videos lessons made the same point about posters and media: preload a resource that is genuinely needed for the first view, and let the rest wait for ordinary discovery. A monospaced face used only in a collapsed technical panel is a weak preload candidate. The primary interface face used by the first heading is a stronger one.

## CSS Font Loading API

The CSS Font Loading API is a browser-side way to define and track faces. `FontFace` represents one face, with a family, a source, and descriptors. `FontFaceSet` is the collection of faces for a document. `document.fonts` is that set. `document.fonts.ready` is a promise that settles when the document's font loads have completed and layout that depends on them has been updated. `document.fonts.check()` reports whether a given font request can be satisfied. `document.fonts.load()` requests faces that match a font shorthand and a sample string.

These APIs are appropriate when script must wait for a face before drawing, for example on a canvas, or when an application needs to show its own loading state. Ordinary HTML text does not need custom JavaScript loading. CSS, `font-display`, and preload already describe the common case. Adding a loader script increases the amount of client code and can request fonts the browser would have skipped.

If an application does call these APIs, the code uses `document` and must run in the browser. In React that means a Client Component. A Server Component can still render the text that the browser will paint with CSS fonts. The following sketch is illustrative and is not a required part of the examples:

```tsx
"use client";

import { useEffect, useState } from "react";

export function FontStatus() {
  const [status, setStatus] = useState("Waiting for document fonts.");

  useEffect(() => {
    let cancelled = false;

    document.fonts.ready.then(() => {
      if (!cancelled) {
        setStatus("Document fonts have finished loading.");
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return <p role="status">{status}</p>;
}
```

The effect observes browser font loading. It does not configure `next/font`, and it does not prove that a particular network request succeeded.

## Advantages and limitations

Understanding the browser timeline explains why a font can be declared and still not downloaded, and why a readable fallback can move layout. The limitation is browser policy. `font-display` names a strategy. It does not publish one stopwatch that every engine implements identically.

## Architectural implications

The application decides which faces exist and how they are declared. The browser decides when a used face is fetched and how to paint text while that fetch is open. Preload and `font-display` are targeted tools. A design system that preloads every weight has already lost the distinction between discovery and priority.
