# Google Fonts through next/font

`next/font/google` exposes Google Fonts as importable loader functions. `Geist` and `Inter` are named exports. A family with a space in its name uses an underscore, so Roboto Mono is `Roboto_Mono`. The function call is the configuration. Next.js uses its font metadata to decide whether the family is variable, which weights exist, and which subsets can be named.

This chapter uses families that the retrieved Next.js font documentation and the Google Fonts catalog actually describe. Geist is the primary example in the Next.js getting-started guide, called without a `weight` because it is variable. The Google Fonts specimen for Geist shows weights from 100 through 900 and italic styles. Inter is the primary example in the font API reference, also called without a required weight, with `slnt` documented as an additional axis. Roboto Mono is the monospaced example in that same reference, also shown without a weight in the multiple-font example. Those facts do not mean every Google family is variable or supports the same subsets.

An airline booking interface is the working example: the booking form uses a variable sans, and a booking reference can use a monospace face only where the reference is shown.

## Static fonts

When a family is not variable, `weight` is required. The Next.js reference uses Roboto this way:

```tsx
import { Roboto } from "next/font/google";

const roboto = Roboto({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});
```

`weight: "400"` asks for the regular face only. An array such as `weight: ["400", "700"]` asks for regular and bold. `style: ["normal", "italic"]` asks for both styles of those weights. Each requested combination can become part of the generated font instance. Loading only the weights the booking UI uses avoids shipping a thin or black face that no screen applies.

This collection's runnable TypeScript examples prefer Geist and Roboto Mono, which the current font API treats as variable. The Roboto call above is documentation of the static form. It is not a second font module, because the lesson examples should not accumulate unused families.

## Variable fonts

A variable font call can omit `weight`. The Next.js comment on Inter states that directly. CSS then selects a supported weight with `font-weight`:

```tsx
import { Geist } from "next/font/google";

export const bookingSans = Geist({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-booking-sans",
});
```

```css
.booking-title {
  font-family: var(--font-booking-sans), sans-serif;
  font-weight: 650;
}
```

The weight has to fall inside the range the generated face exposes. Geist's published styles include 100 through 900, so a request inside that range matches the family as published. A weight outside a font's axis does not create a new master.

By default, Next.js includes the weight axis and leaves extra axes out, specifically to keep the file smaller. `axes` requests those extras. The reference shows `axes: ['slnt']` for Inter because that font has a slant axis. It does not say that every axis is included automatically, and it does not say that Geist uses `slnt`. This collection does not set `axes` on Geist. Italic text, if a product needs the designed italic, has to be checked against the font's metadata and the Next.js version in use before a `style` or `axes` value is added. The examples do not request italic.

## Subsets

`subsets` names subsets that should be preloaded when `preload` is true, which is the default. The API reference defines it that way: the named subsets receive a preload link. Omitting `subsets` while preload remains enabled produces the missing-subset warning. The documented fixes are to name a subset, such as `['latin']`, or to set `preload: false`.

The same guide also says that Google Fonts are automatically subset, which reduces font file size. Those two statements describe related steps, not one identical switch. Automatic subsetting is about which font data Next.js prepares. The `subsets` option, as defined in the option table, identifies what should be preloaded. Specifying `latin` should not be described as proof that every other language resource is absent from the generated assets. The exact files emitted can depend on the font and the Next.js version. This lesson does not inspect a build output.

The useful distinctions are:

- **Character coverage** is what the family can draw.
- **Font subsetting** is the process of emitting smaller ranges of that coverage.
- **Generated font resources** are the files the build actually produces.
- **Preloaded subsets** are the ranges named for early download.
- **Unicode-range selection** is the browser's choice of which generated face applies to which characters.

An English booking UI can preload `latin` because its labels use that range. A Spanish UI still needs accented Latin characters that the chosen Latin subset must actually contain. An international passenger name can require characters outside the preloaded range. If those characters are only in another generated face, the browser can request that face through Unicode range matching, or it can fall back if no face covers them. Preloading Latin does not validate that coverage. A multilingual enterprise product has to test real names, destinations, and catalogue entries against the rendered font.

## Axes and resource size

`axes` is optional and font-specific. Adding an axis includes more variation data. That can be the right trade for a design that uses slant or width, and it is an extra cost when the product never changes that axis. The default weight-only behavior is the documented way to keep the variable file smaller. This collection does not select an axis that the Next.js reference does not attach to the chosen font.

## Build-time downloads

`next/font/google` downloads CSS and font files at build time and then self-hosts them. A developer machine with open network access can compile. A CI job, a corporate build network, or an offline environment can fail on the same commit because the font source cannot be reached. The application code did not change. The build environment did.

That request happens during compilation, before the visitor exists. Reproducible builds need a predictable way to obtain those bytes. Disabling TLS verification or weakening network security is not an acceptable workaround and is not suggested here.

When the build environment cannot depend on an external font host, the architectural alternative is:

1. Obtain the font through an approved process, with a license that allows the intended web use.
2. Store the approved files with the project or in an internal artifact store the build can read.
3. Load them with `next/font/local`.

This collection does not download or copy those files. The local-font chapter shows the loader shape in Markdown only.

## Privacy and delivery

Self-hosting through `next/font/google` removes the browser's direct request to Google for the fonts managed by that call. The Next.js documentation states that no requests are sent to Google by the browser when the user visits the site. Compilation-time network requests can still occur. Other parts of the application can still call Google, embed third-party content, or load analytics. `next/font/google` does not make the whole application privacy-compliant.

For an airline booking interface or an enterprise dashboard, the delivery implication is concrete. Font files become application assets, cached and deployed with the rest of the static output, subject to the hosting configuration. The external dependency moves from the visitor's request path to the build. That is better for the visitor's network and for a content-security policy that does not want a font host in the browser. It is worse for a build that cannot reach the font source. Teams that need hermetic builds should prefer approved local files over a hidden dependency on a public font host.

## Advantages and limitations

Named loaders make a well-known family easy to adopt, and variable fonts avoid an explicit weight list when the API allows the omission. The limitations are the build-time network, the need to verify subsets and axes per family, and the fact that a preloaded Latin subset is not a language strategy.

## Architectural implications

Use one shared module for the booking sans and, if references need a distinct face, a separate monospace definition whose preload matches its real importance. Do not import a new Google family inside each feature. If the build network is restricted, switch the approved files to the local loader instead of special-casing the pipeline.
