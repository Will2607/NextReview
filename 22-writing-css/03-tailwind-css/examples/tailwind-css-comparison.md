# Tailwind CSS: Practical Comparison and Verification

These notes rest the README distinctions. **Standalone `tsx` cannot run Tailwind’s scanner or paint utilities.** Visual checks require an isolated Next.js app that **already** has Tailwind CSS 4. If that app does not exist, **skip verification** rather than installing Tailwind in this repository.

Do not modify `demo-app`, `postcss.config`, or `globals.css` here. Do not replace a production Tailwind entry with `theme-example.css` wholesale: `@import "tailwindcss"` twice stacks Preflight.

## 1. Global CSS vs CSS Modules vs Tailwind CSS

Global CSS uses document-wide selectors. CSS Modules hash local class names. Tailwind emits **global** utilities from **scanned** class strings. The comparison matters when choosing where a flight card’s padding lives: a shared sheet, a colocated module, or `className="p-4"`.

## 2. Semantic CSS classes vs utility classes

`.flight-card` groups many declarations under a role name. `p-4 border rounded-lg` names each decision. The comparison matters for reuse: semantic classes reuse a **bundle**; utilities reuse **atomic rules** and need a React component when the bundle repeats.

## 3. Source candidates vs generated CSS

A candidate is a token in source text. Generated CSS is the subset Tailwind could compile. The comparison matters because `bg-${x}-600` never becomes a candidate, while `"bg-blue-600"` does even on a dead code path if the file is scanned.

## 4. Tailwind CSS 3 vs Tailwind CSS 4

v3: JS config, `content` globs, `@tailwind` directives, `tailwindcss` as PostCSS plugin. v4: CSS-first, automatic detection, `@import "tailwindcss"`, `@tailwindcss/postcss`, `@theme`, `@source`. `@config` still loads JS configs with documented gaps. The comparison matters so 2023 snippets are not pasted into v4.

## 5. Dynamic class construction vs complete conditional strings

Construction (`bg-${color}-600`) hides names from the scanner. Conditional selection (`variant === "primary" ? "bg-blue-700" : "…"`) keeps full literals. The comparison matters for missing styles in production.

## 6. Theme utilities vs arbitrary values

`bg-study-brand` comes from `--color-study-brand` in `@theme`. `bg-[#1d4ed8]` is a one-off. The comparison matters when a hex repeats: it should be a token, not fifty arbitrary values.

## 7. `@theme` vs `:root`

`@theme` registers tokens **and** utilities, top-level only. `:root` is ordinary CSS variables (`--study-note-color`) with no `bg-study-note` unless you also `@theme` them. The comparison matters in `theme-example.css`.

## 8. Responsive variants vs ordinary media queries

`md:grid-cols-2` **is** a media query (`width >= 48rem` by default). Writing `@media` in CSS is the same mechanism without the prefix. The comparison matters so `sm:` is not mistaken for “phones only.”

## 9. CSS visual states vs React state

`hover:` and `focus-visible:` are selectors. `useState` is application state. The comparison matters so buttons stay Server Components.

## 10. Reusable React components vs repeated utility combinations

Copy-pasting twenty utilities is drift. `BookingButton` centralizes maps of complete strings. `@apply` can copy utilities into CSS but fights the utility-first workflow if used for every component.

## 11. Development vs production behavior

Dev regenerates as you type. Production minifies and chunks. Scanned documentation can inflate the sheet. The comparison matters for “why is this class in the CSS if the page never used it?”

## 12. Optional visual verification guide

**Only** if an isolated App Router app already runs Tailwind CSS 4. Do **not** create these files in NextReview automatically.

### Temporary route `/study/tailwind-css`

From `app/study/tailwind-css/page.tsx`, count `../` to the study repo root (six levels from `demo-app/app/study/tailwind-css/page.tsx` **if** you copied the lesson beside that tree — adapt).

```tsx
import { BookingButton } from "../../../../../../22-writing-css/03-tailwind-css/examples/BookingButton";
import { FlightSearchForm } from "../../../../../../22-writing-css/03-tailwind-css/examples/FlightSearchForm";
import { ResponsiveLayout } from "../../../../../../22-writing-css/03-tailwind-css/examples/ResponsiveLayout";
import { ThemeExample } from "../../../../../../22-writing-css/03-tailwind-css/examples/ThemeExample";

export default function Page() {
  return (
    <>
      <ResponsiveLayout />
      <div className="mx-auto flex max-w-5xl flex-wrap gap-3 px-4 py-6">
        <BookingButton variant="primary">Review itinerary</BookingButton>
        <BookingButton variant="secondary" size="small">
          Compare fares
        </BookingButton>
        <BookingButton variant="danger" size="large">
          Cancel hold
        </BookingButton>
        <BookingButton disabled>Hold expired</BookingButton>
      </div>
      <FlightSearchForm />
      <ThemeExample />
    </>
  );
}
```

### Custom theme (isolated app only)

Do **not** replace the app’s existing Tailwind entry. **Append** the `@theme` block and `:root` rule from `theme-example.css` **into that single entry** (which already has `@import "tailwindcss"`). Do not add a second `@import "tailwindcss"`. If the lesson files live **outside** the app’s detected sources, add `@source` pointing at `22-writing-css/03-tailwind-css/examples` in **that** entry.

### Browser checks

1. DevTools: a card’s `padding` should match `p-4`; confirm a `.p-4` (or equivalent escaped) rule exists in generated CSS.
2. Resize: one / two / three columns at default `md` / `lg` minima.
3. Buttons: primary fill, secondary outline, danger red, disabled opacity; Tab shows `focus-visible` outline.
4. Form: labels click to focus; destination shows the static error; `sr-only` preface is in the accessibility tree.
5. `dark:` : emulate `prefers-color-scheme: dark` and confirm card backgrounds.
6. After merging `@theme`, `bg-study-brand` computes to `#1d4ed8`; `.study-theme-note` uses `--study-note-color`.
7. Temporarily write `className={\`bg-${"blue"}-600\`}` in a scratch component: the blue background should **fail** to appear if that full class exists nowhere else — then revert. Do not leave broken construction in the lesson files.

### Removal

Delete the temporary route. Revert `@theme` / `@source` edits in the isolated app. Leave `22-writing-css/03-tailwind-css/` as documentation.
