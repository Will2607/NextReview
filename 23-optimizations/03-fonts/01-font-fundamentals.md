# Font fundamentals

Digital text is a sequence of characters. What the visitor sees is a sequence of glyphs drawn from a font. Typography optimization starts by keeping those ideas separate. A payment screen that asks for the "bold version of the brand font" is asking for a specific font file or a specific location on a variation axis, not for a new typeface.

This chapter stays at the level a frontend engineer needs in order to choose, load, and fall back from fonts. It is not a font-rasterizer course.

## Typeface, font, family, and face

A **typeface** is the design. It is the set of shapes and proportions that make one design recognizable across sizes and weights. Inter and Geist are typeface names. A marketing site and an administration dashboard can use the same typeface and still load different fonts from it.

A **font** is a concrete realization of that design: a file, or a face inside a file, that a browser can use to draw text. "Inter Regular" and "Inter Bold" can be two static fonts. A variable font can contain a range of weights in one file. The typeface is the design. The font is the resource the browser loads.

A **font family** is the CSS name that groups related faces. `font-family: Inter, sans-serif` names a family first and a generic fallback second. A **font face** is one usable combination of family, weight, style, and stretch. The browser matches a request such as weight 700 and italic to a face. If that face is missing, it chooses another face or synthesizes an approximation.

This distinction matters because a design system can specify the typeface once and still make a poor delivery decision by shipping every face. The architectural choice is which faces the product actually uses.

## Characters, glyphs, and shaping

A **character** is a unit of text, such as the letter A, the digit 1, or a combining accent. A **Unicode code point** is the number assigned to a character in Unicode. A **glyph** is a drawn shape in a font. A character and a glyph are not always equivalent.

One character can have more than one glyph. An italic "a" and a roman "a" are different drawings of related characters. Some fonts also provide alternate glyphs for the same character. Several characters can become one glyph. A ligature can draw "fi" as a single shape. A sequence of a base letter and a combining mark can be positioned as one visual result. Some writing systems shape letters differently depending on their neighbors.

**Text shaping** is the conceptual step that turns a character sequence into positioned glyphs using the font's features and the rules of the language. The browser and the text-shaping system do this. Application code usually supplies characters, a language, and CSS. It does not place outlines itself.

An internationalized passenger record shows why this matters. The name field contains characters. The selected font must contain glyphs for those characters, and the shaping behavior must be appropriate for the script. A Latin subset that covers English interface labels does not prove that the same font can draw an Arabic customer name or a destination written with a different set of Latin characters.

## Font metrics and fallback

**Font size** is the requested size of the text, commonly in `rem` so it follows the user's root size. **Line height** is the spacing of lines. A unitless line height is a multiplier of the font size, which keeps spacing proportional when text is resized. **Letter spacing** is extra space between characters. **Kerning** is the font's pairwise adjustment between specific glyphs, such as a tighter space between certain letter pairs. Kerning is a font feature. Letter spacing is an author adjustment applied more uniformly.

The **baseline** is the line on which most letters sit. **X-height** is the height of lowercase letters such as "x". **Cap height** is the height of flat capital letters. **Ascenders** rise above the x-height, as in "h" and "b". **Descenders** fall below the baseline, as in "g" and "y". **Font metrics** describe these vertical relationships, the widths of glyphs, and the spacing the layout engine uses.

A **font fallback** is the next family the browser tries when the preferred face is unavailable or lacks a glyph. Fallback is not only a whole-paragraph decision. If the selected font has no glyph for a character, the browser can use a fallback glyph for that character while keeping the preferred font for the rest of the text.

Metrics matter even when two families look similar. Different widths change line wrapping. Different ascenders and descenders change line boxes. A substitution can move a button, a total, or a heading. That movement is a layout concern, which later chapters connect to Cumulative Layout Shift.

## Classification

**Serif** faces have small strokes at the ends of major strokes. They are often used for long editorial reading and for some brand moments. **Sans-serif** faces omit those terminal strokes. They are common in product interfaces because they remain clear at UI sizes and across weights. **Monospace** faces give each character the same advance width. They are useful for code, identifiers, and columns of technical data that should align character by character. **Display** faces are designed for large, short text such as a campaign headline. They are a poor default for account numbers and dosage instructions.

**Generic font families** are CSS categories such as `serif`, `sans-serif`, `monospace`, `system-ui`, and `ui-monospace`. They do not name one file. The browser maps them to a font available on the device. **System fonts** are those installed with the operating system or the browser. **Web fonts** are font resources the page supplies.

Practical characteristics, without claiming that one category is universally more readable:

- An airline marketing page may use a display or serif face for a short headline and a sans-serif face for the booking form. The headline is decorative. The form is the task.
- A financial transaction dashboard needs stable columns of amounts. Tabular figures, when the font supports them, solve alignment better than switching the whole interface to a monospace face.
- A healthcare administration system needs ordinary UI text to stay clear at working sizes. A thin display face for patient names or record identifiers adds recognition risk.
- An e-commerce product description is continuous reading. Size, line height, line length, and contrast matter at least as much as the presence or absence of serifs.
- An administration console that shows configuration keys benefits from a monospace face for those keys, while labels and explanations can stay in the interface sans-serif.

Readability also depends on size, spacing, contrast, language, and context. A face that is comfortable for short English labels can be hard to read in a dense table, at a very light weight, or in a script it barely covers. No category is accessible by itself.

## Weights and styles

Conventional CSS weight numbers are:

| Number | Common name |
| --- | --- |
| 100 | Thin |
| 200 | Extra Light |
| 300 | Light |
| 400 | Regular |
| 500 | Medium |
| 600 | Semi Bold |
| 700 | Bold |
| 800 | Extra Bold |
| 900 | Black |

Weight names differ between families. One foundry's "Book" may sit near 400. Another family's "Medium" may not be 500. The CSS number is the request. The font file decides whether that request has a designed face.

Not every family supports every weight. Geist, as published on Google Fonts, exposes weights from 100 through 900, including italic styles. Another family used for a logo may ship only 400 and 700. Requesting 300 from a family that has no 300 face does not create a designed light face.

**Normal** style is the roman, or upright, face. **Italic** style is a designed italic, often with different letterforms. **Oblique** style is a slanted form. It may be a designed oblique, or the browser may slant the roman outlines. **Synthetic bold** thickens glyphs when a bold face is missing. **Synthetic italic** or oblique slants glyphs when an italic face is missing. **Font synthesis** is that browser behavior. CSS can disable it with `font-synthesis`, which is useful when a synthetic bold would be confused with a real weight in a financial UI. Disabling synthesis does not create the missing face. The browser then matches a nearby available face.

Requesting an unavailable weight or style causes the browser to select a nearby face or, when synthesis is allowed, to approximate the missing appearance. Nearby matching can make a "semibold" heading look the same as regular text. Synthesis can make text look bold without the spacing the designer intended. Either result is a reason to load the faces the interface actually uses and to avoid requesting the rest.

## Formats

**TrueType** is an outline font technology and a file format widely used on desktop systems. **OpenType** is a font format that can contain TrueType outlines or Compact Font Format outlines, plus layout tables for features such as ligatures, numerals, and script shaping. They are not mutually exclusive technologies in every context. An OpenType font can be built on TrueType outlines. A file extension alone does not reveal every table inside the file.

**WOFF** and **WOFF2** are web font containers. They package font data for web delivery and compress it. WOFF2 uses a stronger compression method than the original WOFF container and is the usual preference for modern web delivery because browsers that this collection targets can use it, and the compressed container reduces transfer compared with an uncompressed desktop file of the same font data. File size still depends on the glyphs, tables, and axes inside that particular font. WOFF2 is not automatically smaller than every other package of a different font.

A desktop TrueType or OpenType file can be a legitimate source for a build pipeline. The file the browser downloads for a web page is commonly a WOFF2 resource produced from that source. Licensing has to allow that web use. Format conversion is not permission to redistribute a font.

## Static and variable fonts

A **static font file** holds one designed face, such as regular or bold. A **variable font file** holds one or more variation axes. The application can choose values along an axis instead of switching files for every step.

Common registered axes are:

| Axis | What it varies |
| --- | --- |
| `wght` | Weight |
| `wdth` | Width |
| `opsz` | Optical size |
| `slnt` | Slant |
| `ital` | Italic |

Supported axes depend on the individual font. A variable font with only `wght` cannot supply optical sizing. Next.js documents that, for a Google variable font, weight is included by default and additional axes are requested with the `axes` option. Inter is documented there as a font that can add `slnt`. That does not mean every family supports `slnt`.

The CSS properties that correspond to standard features are `font-weight`, `font-style`, `font-stretch`, and `font-optical-sizing`. `font-variation-settings` sets axes directly. High-level properties are generally preferable for standard features because they participate in font matching and cascade in the way other CSS expects. Low-level settings are appropriate when the design needs an axis that the high-level property does not express.

Static delivery loads separate files:

```text
Regular font file
Medium font file
Bold font file
```

Variable delivery uses one or more variable resources:

```text
One or more variable font resources
    |
    v
Multiple supported weight values
```

A variable family may still require multiple files for different styles, subsets, or other variations. Italic is often a separate resource even when roman weights are variable. A Latin file and an Arabic file can also be separate.

A variable font is not automatically smaller than every collection of static fonts. If the interface uses only regular and bold, two small static files can be less data than a variable file that contains the full weight axis and extra tables. If the interface uses many weights, one variable file can replace several static files. The resource size depends on the selected font, the axes it contains, and the weights and styles the product actually uses.

## Subsets and language coverage

**Character coverage** is the set of characters for which a font has glyphs. A **font subset** is a smaller font resource that keeps only some of that coverage, often a Unicode range associated with a script. A **Unicode range** describes code points, not languages.

Latin script is shared by English, Spanish, and many other languages, but those languages do not use the same characters. Spanish interface copy may need accented letters that a minimal English subset does not include. Latin Extended ranges cover additional Latin characters. Cyrillic, Greek, and Arabic are different scripts and usually different subsets. Other writing systems follow the same idea: the subset is a character inventory, not a translation.

Loading only necessary font data can reduce transfer. An English administration screen does not need to download Arabic glyphs to render its own labels. An internationalized application must still preserve coverage for the data it shows. Passenger names, destination names, product catalogues, and customer records are data, not interface chrome. They can contain characters outside the interface language.

A subset is not a language. Several languages can share a script and still require different characters. Selecting `latin` does not prove that every Spanish destination name will render in the web font, and it says nothing about an Arabic name. The Internationalization lesson covers locale, direction, and formatting. This chapter adds the font responsibility: the shaping and glyph coverage have to exist for the characters that formatting produces. Currency formatting and translated labels do not supply missing glyphs.

## Advantages and limitations

A precise vocabulary prevents two expensive mistakes: shipping every weight because the typeface offers them, and assuming a family name guarantees every language in the product. The limitation is that coverage and file size are properties of a real font file. This lesson does not measure those files.

## Architectural implications

Design systems should name the typeface, the roles that use it, and the faces that will be delivered. International products should treat glyph coverage as a content requirement, reviewed with real names and catalogues, not as a subset checkbox. Later chapters show how the browser and Next.js act on those choices.
