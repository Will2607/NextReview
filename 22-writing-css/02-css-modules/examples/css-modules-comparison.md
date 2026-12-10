# CSS Modules: Practical Comparison and Verification

These notes rest the README distinctions. They are not a performance ranking. **Standalone `tsx` cannot process `.module.css` the way Next.js does** and cannot show cascade, media queries, or focus rings. Visual verification belongs in a browser inside a Next.js App Router app.

Do not modify this repository’s live `demo-app` layout or `globals.css`. Prefer an isolated learning app or a disposable copy. Importing `FlightList` does not inject global `button { }` rules, but it does add the generated classes from the three modules to whatever route renders it.

## 1. Global CSS versus CSS Modules

Global CSS uses source class names as document class names. CSS Modules transform **local** class identifiers and export a mapping. The comparison matters because `.card` in two global files is one class, while `.card` in two modules is two generated classes. Both still participate in the cascade.

## 2. Global class names versus local class identifiers

`class="card"` is a public document contract. `styles.card` is a file-local identifier resolved at build time. The comparison matters whenever two teams want the same short name.

## 3. Source CSS versus processed CSS

You author `.title { font-weight: 600; }`. The browser receives a hashed selector. The comparison matters so you inspect **generated** names in DevTools and never paste them into JSX.

## 4. Hardcoded class names versus imported mappings

`className="FlightCard_title_a1b2"` breaks on the next hash. `className={styles.title}` tracks the mapping. The comparison matters in code review: generated strings in source are a defect.

## 5. Static class names versus dynamic class selection

`styles.card` is always the card chrome. `variant === "primary" ? styles.primary : styles.secondary` chooses among **existing** rules. The comparison matters so nobody thinks React is compiling CSS on each render.

## 6. Base classes versus variant classes

`.button` is shared geometry. `.primary` / `.secondary` are paint. The comparison matters for cascade: put conflicting properties on the variant, not on both with the hope that JSX order will pick a winner.

## 7. Combining classes versus CSS Modules composition

`${styles.button} ${styles.primary}` or `[].join(" ")` sets two classes in HTML. `composes: button;` may export **two** names from **one** mapping key. Turbopack supports `composes` between `.module.css` files, not from global `.css`. This lesson’s button uses TypeScript combination. The comparison matters when debugging why `styles.primary` is a space-separated string.

## 8. Local scope versus cascade and inheritance

Local scope changes **names**. The cascade still resolves **declarations**. Inheritance still copies `font-family` from `body`. The comparison matters so “scoped” is not mistaken for Shadow DOM.

## 9. Global design tokens versus component styles

`--study-color-primary` is a document-level role. `.primary { background-color: var(--study-color-primary, #1d4ed8); }` is component paint with a fallback. The comparison matters: tokens stay global; modules consume them without importing the previous lesson.

## 10. Component colocation versus centralized stylesheets

A folder per component keeps ownership clear. A single `components.css` reintroduces global naming pressure. The comparison matters at the moment a feature is deleted: colocated CSS can leave with it.

## 11. Server Components versus Client Components using CSS Modules

Both may import `.module.css`. `"use client"` is for hooks, events, and browser APIs. The comparison matters so styles are not used as an excuse to enlarge the client bundle.

## 12. Development versus production behavior

Fast Refresh updates modules in `next dev`. Production minifies and chunks CSS; hashes change; import order still matters. The comparison matters for “works on my machine” overlap bugs.

## 13. Practical verification guide

Do **not** create these files automatically in this repository.

### Temporary route `/study/css-modules`

From `demo-app/app/study/css-modules/page.tsx` the climb to the repository root is **six** `../` segments. Count from the file you actually add.

```tsx
import { FlightList } from "../../../../../../22-writing-css/02-css-modules/examples/FlightList";

export default function Page() {
  return <FlightList />;
}
```

Do **not** change the existing root layout or global stylesheet for this exercise. The modules include `var(..., fallback)` so they render without the Global CSS lesson’s tokens. Optional: in a **disposable** copy you may import the previous lesson’s tokens first if you want live token values instead of fallbacks.

### Browser checks

1. Open `/study/css-modules`. Expect a heading, lede, three flight cards (AE1001, AE1002, AE1003), and three buttons (primary, secondary, disabled “Hold expired”).
2. Inspect a card in DevTools. The `class` attribute should **not** be the literal `card`. Relate `styles.card` in source to the generated token on the `article`.
3. Confirm AE1001’s title class differs from any `.title` on the section heading (`FlightList`’s `.title` vs `FlightCard`’s `.title`).
4. Primary button: filled. Secondary: outline. Disabled: reduced opacity, `disabled` attribute, not clickable.
5. Tab to each enabled button. A `:focus-visible` outline should appear. Do not use a mouse-only check.
6. Narrow the viewport: one card column. Widen past about `48rem`: two columns. Past about `64rem`: three. The actions row wraps.
7. Computed `padding` on a card should be `1rem` when `--study-space-md` is unset (fallback).
8. Inherited `font-family` on card text should follow `body` unless you overrode it in a disposable layout.
9. In the Styles pane, note which rule wins for button `background-color` (`.primary` vs `.button`). HTML class order should not be the explanation.
10. If you run `next build` in a **disposable** app, compare hashed class names and CSS chunks with development. Do not run a production build against this study tree as part of the lesson.

### Removal

Delete `app/study/css-modules`. Discard the disposable copy. Leave `22-writing-css/02-css-modules/` as documentation.
