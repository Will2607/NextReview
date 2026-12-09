# Global CSS: Practical Comparison and Verification

These notes rest the README distinctions while you inspect styles in a browser. They are not a ranking of styling libraries. Visual CSS **cannot** be established by running a `.tsx` file with `tsx`.

Importing these educational global rules into an **existing** application can restyle **every** route whose document matches the selectors (`body`, `button`, `.study-*`, and the `:where()` type rules). Prefer an isolated learning app or a **disposable working copy**. Do not replace a production root layout wholesale. Do not perform that copy or integration in this repository’s live `demo-app` as part of this lesson.

## 1. Global styles versus component-specific styles

A global rule matches **any** element that satisfies its selector. A component-specific mechanism (CSS Modules, local conventions, later topics) aims to limit that blast radius. The comparison matters because a shared `button { }` is convenient until two features need different buttons. Use global CSS for typography, tokens, reset, and focus. Keep seat-map chrome out of `globals.css`.

## 2. App Router versus Pages Router integration

App Router conventionally imports global CSS from `app/layout.tsx` and **allows** imports from other `app` files, while documenting that sheets **may stay loaded** across navigations. Pages Router centralizes application-owned global CSS in `pages/_app.tsx` to avoid those conflicts at the framework boundary. The comparison matters so you do not apply a Pages Router compiler story to App Router, or App Router permissiveness to Pages Router.

## 3. Cascade versus specificity

The **cascade** is the full algorithm (origin, importance, layers, then later steps). **Specificity** is one step inside it: selector weight as ID–CLASS–TYPE. The comparison matters because raising specificity cannot beat a higher origin or `!important` in a winning origin, and because “make the selector longer” is not a cascade strategy.

## 4. Cascade versus inheritance

The cascade chooses among **declared** values on **this** element. Inheritance copies certain **computed** values from the **parent** when nothing was declared. `color` often inherits; `margin` usually does not. The comparison matters so you stop expecting `body { margin: 0 }` to zero-out every descendant.

## 5. Reset versus normalization

A **reset** removes or reduces selected user-agent styles so you start from a thinner baseline. **Normalization** tries to make those defaults **consistent** across browsers without deleting their purpose. The comparison matters because an aggressive reset can remove focus outlines and heading rhythm that people rely on.

## 6. Primitive versus semantic design tokens

`--study-color-blue-700` is a swatch. `--study-color-primary` is a **role** that currently points at that swatch. Semantics let a dark-theme boundary retarget roles without rewriting every component rule. The comparison matters when a rebrand should change “primary” once.

## 7. CSS custom properties versus hardcoded values

`background-color: var(--study-color-surface)` is resolved by the browser at computed-value time and inherits. `background-color: #f8fafc` is a literal that will not follow a theme wrapper. Custom properties are not JavaScript `const` snapshots. Hardcoding is fine for a one-off; it is expensive for a product palette.

## 8. Mobile-first versus desktop-first styling

Mobile-first: one column by default, `min-width` adds columns. Desktop-first: many columns by default, `max-width` subtracts them. The comparison matters for override order: in this lesson, the grid starts at `1fr` so a forgotten media query still yields a usable narrow layout.

## 9. Development versus production CSS behavior

`next dev` Fast Refresh can update CSS quickly and may order chunks differently. `next build` minifies and code-splits CSS into **multiple** files. Next.js documents that **ordering can differ** and should be checked in the production build. CSS can load with JavaScript disabled in production; development refresh needs JavaScript. The comparison matters so a “works in dev” overlap bug is not dismissed.

## 10. Practical verification guide

Do **not** create the following files in this repository automatically. If you verify visually, use a disposable App Router copy (Next.js 16) so the real `demo-app` layout and `globals.css` stay untouched.

### A. Stylesheet imports in a root layout (additive, not a wholesale replace)

Keep the existing `html`/`body` structure. **Add** these imports **after** you understand they will affect **all** routes in that app. Count `../` from **that** `layout.tsx` to the repository root (five levels from `demo-app/app/layout.tsx`).

```tsx
import "../../../../../22-writing-css/01-global-css/examples/design-tokens.css";
import "../../../../../22-writing-css/01-global-css/examples/globals.css";
import "../../../../../22-writing-css/01-global-css/examples/responsive-styles.css";
```

Order is tokens, foundations, responsive overrides. Do not alphabetically sort these imports. Do not delete the app’s existing CSS until you know whether both sheets will fight over `body`.

### B. Temporary page at `/study/global-css`

From `app/study/global-css/page.tsx`, the climb to the repository root is **six** `../` segments:

```tsx
import { GlobalStylesExample } from "../../../../../../22-writing-css/01-global-css/examples/global-styles-example";

export default function Page() {
  return <GlobalStylesExample />;
}
```

The page does not import CSS. It assumes the layout already loaded the three sheets. `GlobalStylesExample` is a Server Component: no `"use client"`.

### C. Browser checks (behavior, not a single screenshot)

1. Open `/study/global-css`. Expect a heading, lede, two flight cards, a passengers field, a cabin select, a non-submitting button, a baggage link, and a dark-theme preview card.
2. Narrow the viewport: cards stack in **one** column. Widen past about `48rem`: **two** columns. The form fields sit side by side at that breakpoint; the button spans the form width and stays start-aligned.
3. In developer tools, inspect a card. Confirm `background-color` uses `var(--study-color-surface-raised)` and that the computed color changes inside `[data-theme="dark"]`.
4. Inspect `body`. Confirm `font-family` and `color` inherit into the paragraph. Confirm `margin` on `body` is `0` while the container provides padding.
5. Compare matched rules on `.study-page-heading` versus `:where(h1, h2, h3)`. The class should win font-size because `:where()` is specificity `0-0-0`.
6. Press **Tab**. Focus should move through the link, number field, select, and button with a visible outline (`:focus-visible`). Do not use a mouse-only check.
7. In the browser’s rendering settings, emulate **`prefers-reduced-motion: reduce`**. The button’s short transition should disable. Other user-agent animations are intentionally left alone.
8. Inspect `.study-theme[data-theme="dark"]` computed `--study-color-text` versus `:root`. Descendants should use the overridden semantic tokens.
9. If you also run `next build` in **that disposable app**, compare the emitted CSS chunks with what you saw in `next dev`. Do not run a production build against this study repository as part of the lesson.

### D. Removal

Delete the temporary `app/study/global-css` folder. Remove the three educational CSS imports from the copy’s layout. Discard the disposable copy. Leave this collection’s files in `22-writing-css/01-global-css/` as documentation.

Local `tsx` success (there is no runner here) would only prove TypeScript syntax. It would not prove cascade, media queries, or focus rings.
