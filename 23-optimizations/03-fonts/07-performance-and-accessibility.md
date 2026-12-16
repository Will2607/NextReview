# Performance and accessibility

A font decision changes when text appears, whether it moves, and whether people can read it. Those are related and not identical. A face can load quickly and still be a poor choice for an account number. A system font can be immediate and still fail contrast if the color is wrong.

## What font resources cost

The browser has to discover the face, often from CSS, then schedule the download, wait for latency and transfer, decode the file, and cache it for later use. Metric differences between the fallback and the final face change layout. Painting uses the face that matching selected. Priority matters because a font preload competes with the stylesheet, the hero image, and the checkout script.

On the critical rendering path, a font blocks the preferred appearance of text. With `font-display: swap`, it usually does not block the first visible fallback. With a block period, it can delay visible text. Either way, a large file delays the moment the preferred face can be used.

Field measurements come from real visits, aggregated for a percentile. Laboratory measurements come from a controlled run. Both are useful. A lab run does not replace the 75th percentile of field data, and one warm-cache reload does not describe a first visit.

## Core Web Vitals

The recommended thresholds, evaluated at the **75th percentile**, are:

- **Largest Contentful Paint:** 2.5 seconds or less.
- **Cumulative Layout Shift:** 0.1 or less.
- **Interaction to Next Paint:** 200 milliseconds or less.

A text heading or a price can be the LCP element. If the browser waits to paint it, or paints it only after a late font, the font is part of that element's timing. LCP is recorded when the element paints. A later font swap does not automatically move the LCP timestamp, but a strategy that keeps the text invisible does delay the first paint of that text.

Fallback substitution changes widths and line breaks. Those shifts contribute to CLS when they move visible content. `next/font` can generate an adjusted fallback, through `adjustFontFallback`, to reduce that difference. The adjustment does not guarantee zero CLS. Glyph widths can still differ, and a wrong metric source can leave a shift in place.

Font bytes compete with other critical resources. Preloading a secondary family reduces bandwidth available to the primary face and to the LCP image. Optimizing fonts can improve a text-heavy page and do nothing for a page whose LCP element is a video poster. It can affect INP indirectly when decoding or layout work lands on the main thread during interaction. It does not guarantee a better INP, because INP is dominated by event handling, rendering of the interaction, and other main-thread work.

`font-display`, preload, fallback metrics, WOFF2, variable fonts, subsets, and the browser cache are the levers. Each one helps only the problem it names. A variable font reduces the number of files only when it replaces files the page would have loaded. A subset reduces transfer only for the ranges that were actually removed from the resources the browser fetches. A cache hit helps the second view, not the first cold view.

## Choosing a strategy

**System font stacks** avoid a download and use faces the device already trusts. The rendered family differs by operating system. They fit a performance-sensitive interface that values immediate, stable text over a custom brand face.

**Self-hosted web fonts** keep a chosen family while serving it from application assets. The browser still downloads them. They fit a brand or a readability requirement that system fonts do not meet.

**Direct external font loading** makes the visitor request another origin. It adds a runtime dependency and a content-security exception. `next/font` exists partly so the visitor does not do this for the application's own fonts.

**Font preloading** helps a face that the first view will use and that CSS would otherwise discover late. It hurts when the file is not needed.

**Route-specific loading** keeps a campaign or monospace face on the routes that use it. **Multiple families** are justified by roles, not by a design file that lists every available family. **Optional secondary fonts** can use `preload: false` or `font-display: optional` so a late arrival does not disturb the task.

1. **Airline checkout.** The business requirement is to complete payment without hidden labels or jumping totals. Immediate text and predictable layout outrank a decorative face. A system stack, or one self-hosted text face with `swap`, adjusted fallback, and no extra display family, matches that requirement. Preload only the face the summary and the actions use.
2. **Financial dashboard.** Values change constantly. Tabular figures in a single text face keep columns still. A monospace face for every number is unnecessary if the chosen font supports tabular numerals. Cache the one face. Do not preload a marketing serif that the dashboard never renders.
3. **Healthcare application on older devices.** Extra font downloads and heavy variable axes compete with limited devices. A small set of static faces, or system fonts, keeps the record readable. Decorative weights and unused scripts should stay out of the bundle. Accessibility of identifiers matters more than brand novelty.
4. **E-commerce landing page.** A display face can serve the campaign heading if it is confined to that route and the product title remains in a readable text face. Preload the display face only when it is the LCP text. The shopping flow should not inherit it globally.
5. **Internationalized administration system.** Coverage is the performance problem in disguise. Downloading every script up front is expensive. Omitting a script that customer records use is a correctness bug. Preload the subsets for the interface language, allow Unicode-range fetches for record data, and confirm that the family actually contains those characters. Fallback chains should include a face that can cover the scripts the product accepts.

## Accessibility

Legibility is the combination of a suitable face, a size people can read, a hierarchy that shows what is primary, and spacing that survives user changes. Relative units (`rem`) let text follow user scaling. Line height as a unitless multiplier stays attached to that size. Letter spacing can help or hurt. Large positive spacing in a button can make a short label wrap or collide if the layout cannot grow.

Text contrast is a separate requirement from the font file. WCAG 2.2 Success Criterion 1.4.3 Contrast (Minimum), Level AA, requires a contrast ratio of at least 4.5:1 for ordinary text and at least 3:1 for large-scale text and images of large-scale text, with the documented exceptions. The understanding document treats 18 point text, or 14 point bold text, as the general notion of large text, and it notes that very thin or unusual fonts can make that approximation a poor guide. A thin weight can fail the practical reading task even when a nominal ratio passes, because the strokes do not carry the color. The criterion does not set a universal minimum font size for all web interfaces.

Success Criterion 1.4.4 Resize Text, Level AA, requires that text can be resized up to 200 percent without assistive technology and without loss of content or functionality. Success Criterion 1.4.12 Text Spacing, Level AA, does not require authors to ship those spacing values. It requires that content not lose information or function when the user sets line height to at least 1.5 times the font size, paragraph spacing to at least 2 times the font size, letter spacing to at least 0.12 times the font size, and word spacing to at least 0.16 times the font size, except for properties a writing system does not use. Success Criterion 1.4.10 Reflow, Level AA, requires that content can reflow at a width equivalent to 320 CSS pixels, which corresponds to 1280 CSS pixels at 400 percent zoom, without two-dimensional scrolling for content that is not specifically excepted.

These are requirements. "Use a sans-serif" and "keep lines near 80 characters" are recommendations. A font choice does not satisfy them automatically. A beautiful family with clipped zoom, fixed pixel containers, and gray-on-gray labels still fails.

Risky patterns include extremely thin weights for important text, letter spacing so wide that words fragment, lines so long that they are hard to track, fixed-height containers that clip resized text, uppercase paragraphs that remove word shape, and decorative faces used for payment amounts or clinical data.

Identifiers need distinguishable characters. Booking references, flight numbers, transaction identifiers, medical record numbers, and amounts are often read aloud or copied. Uppercase I, lowercase L, and the digit 1 can look alike. Uppercase O and the digit 0 can look alike. A face with a slashed or dotted zero, or a clearly tailed lowercase L, reduces that ambiguity when the product cannot change the identifier format. When the font cannot, presentation can help: grouping, a dedicated technical style, or a monospaced face used only for the identifier. The format of the identifier remains a business rule. The font only renders it.

## Manual validation

This collection does not run these tools and does not invent scores.

The Network panel shows font URLs, the request origin, transfer size, initiator, preload, and cache status. A font requested from `fonts.googleapis.com` is not the self-hosted result `next/font` describes. A second request for the same file with a different CORS mode can mean a preload did not match.

The Performance panel shows when the face was requested and when text layout happened. Computed styles show the used `font-family`. The rendered-font view shows which face, and sometimes which fallback, actually drew a node. Lighthouse and PageSpeed Insights report laboratory signals, including font-related opportunities. They are not field data. Performance APIs and the CSS Font Loading API can mark when faces finish in the browser. Real user monitoring can record LCP and CLS in the field if the product has chosen to collect them.

Inspect whether each declaration caused a request. A weight that no element uses should not appear as a required download. Compare a cold cache with a warm cache, a fast network with a slow one, and a desktop session with a phone-sized session. Then compare the laboratory note with field percentiles before changing the system.

A practical procedure:

1. Load the route with an empty cache and list every font request, its origin, and its initiator.
2. Confirm that preloaded URLs match later font URLs and that secondary faces are not preloaded by accident.
3. Check computed and rendered fonts on a heading, a paragraph, an identifier, and a total.
4. Resize text to 200 percent and increase line height and letter spacing. Look for clipping and overlap.
5. Repeat with a warm cache and with CPU and network constraints available in the browser tools.
6. Compare the observations with the intended strategy. Do not treat one run as a Core Web Vitals result.

## Advantages and limitations

Performance work keeps the preferred face from overwhelming the page. Accessibility work keeps the text usable when the preferred face is late, resized, or merely the wrong drawing of a digit. Neither is completed by turning `adjustFontFallback` on.

## Architectural implications

Write the loading strategy next to the route's purpose. Checkout and clinical records default to fewer faces and readable text. Campaign pages can add a face with a scope and a preload decision. Measurement is part of the decision, and it happens in the application, not in this lesson.
