# Global CSS in Next.js

The Rendering and Composition lessons explained how React components describe **structure** and **behavior**: a Server Component can render a flight summary, a Client Component can own a passenger stepper, and composition decides which of those pieces sit where in the tree. None of that work tells the browser **how those elements should look**. A heading and a payment total can share the same HTML element type and still need different sizes, colors, and spacing. **CSS** — Cascading Style Sheets — is the language of those visual rules.

This lesson studies **Global CSS** in **Next.js 16** App Router with **React 19**. The App Router demo in this repository uses Next.js **16.3.3**. The examples are educational files. They are not wired into `demo-app`. They do not install Tailwind, Sass, CSS Modules, or CSS-in-JS. Those mechanisms appear later on the roadmap.

---

## 1. Introduction to Styling in Next.js

When a browser receives an HTML document, it must decide how each element is displayed. **HTML** supplies structure and semantics: this node is a heading, that node is a button, this region is a form. **React** is the component-based way Next.js *produces* that HTML (and later, interactive behavior). **CSS** supplies rules that describe visual properties: color, typography, spacing, positioning, and layout.

Those three layers answer different questions. HTML answers “what is this?”. React answers “which component is responsible for this region, and does it run on the server or the client?”. CSS answers “how should matching elements appear?”. Mixing the questions is how teams end up putting pixel values inside every component, or putting every visual rule into one unreadable file.

An airline product makes the need for a **styling architecture** concrete. Navigation, flight cards, booking forms, passenger details, and payment summaries must look like one product: the same typeface, the same notion of “primary action,” the same spacing rhythm. They also have **local** visual jobs. A seat map is not a flight card. A payment summary is not a navigation bar. Shared foundations without isolation produce accidental coupling. Isolation without shared foundations produces a collage.

**Global CSS** is the first, oldest, and still essential piece of that architecture. It is the right place for document typography, design tokens, resets, and accessibility defaults. It is the wrong place for every border radius of every one-off widget. The rest of this lesson explains what “global” actually means in the browser, how Next.js loads those rules, and how cascade, specificity, and inheritance decide what the passenger finally sees.

---

## 2. What Is Global CSS?

**Global CSS** is a set of stylesheet rules whose selectors are **not automatically isolated** to the component or file that imported the stylesheet. Isolation, if it exists, comes from the **selectors you wrote** (and from later mechanisms such as CSS Modules, which this lesson does not implement). Importing `./globals.css` from `layout.tsx` does not wrap those rules in a private namespace.

The browser’s job is matching. It walks the document tree. For each element, it asks which selectors in loaded stylesheets match that element. Matching is based on the selector and the element’s identity in the tree — tag name, classes, ids, attributes, position — not on which JavaScript module rendered the element.

```css
body {
  font-family: Arial, sans-serif;
}
```

`body` is a **type selector**. It matches the single `body` element. `font-family` is a **declaration**: a property and a value. Because `font-family` is an inherited property (section 9), descendants that do not set their own font typically **inherit** Arial. A paragraph inside a flight card, even if that card was rendered by a different React component, still sits under `body` in the HTML tree. The rule reaches it.

This is the central surprise for engineers coming from component-scoped styling: **CSS scope is determined by selectors and CSS scoping mechanisms, not by the location of a JavaScript import.** A stylesheet imported by a booking widget can still style a button on the search page if both buttons match `button` or `.primary`.

Appropriate global responsibilities follow from that fact:

- Document typography (`font-family`, base `font-size`, `line-height`)
- Base and semantic colors
- Document background
- Shared **design tokens** (named values; section 11)
- A restrained **reset** or normalization of user-agent defaults
- Common accessibility foundations (focus, reduced motion)
- Application-wide layout conventions (content width, grid gaps)

Component-specific chrome — the exact layout of a seat map — belongs in a later, more local mechanism. Global CSS remains the shared floor those mechanisms stand on.

---

## 3. How Next.js Integrates CSS

Next.js lets you write:

```ts
import "./globals.css";
```

That statement is **not** the same as importing a JavaScript function. At runtime, `import { add } from "./math"` evaluates a module and binds exports. `import "./globals.css"` is a **dependency declaration** for the framework’s **build tooling**. Next.js (via its bundler) discovers the file, records that this module depends on that stylesheet, processes the CSS, and emits stylesheet **resources** the browser can load. Your JavaScript does not typically iterate CSS rules at runtime because of that import.

```text
How a global stylesheet reaches the browser

CSS source file (globals.css)
        |
        v
Next.js module dependency graph
(layout.tsx imports the CSS file)
        |
        v
CSS processing and bundling
(resolve imports, minify in production, split chunks)
        |
        v
Stylesheet resources
(link tags / CSS files associated with the route)
        |
        v
Browser rendering
(match selectors, run the cascade, paint)
```

Read the diagram in order. **Discovery** happens because a JS/TS module imported the file, or because another CSS file `@import`ed it. The **dependency graph** is the same idea as in the Composition lesson: files point at files. **Processing** may resolve `@import`, apply configured PostCSS plugins (this lesson does not add any), and in production **minify** whitespace and comments. **Bundling** may **merge** related CSS into chunks; Next.js documents that production CSS is concatenated into **many** minified, code-split `.css` files — not necessarily one file for the whole app. **Code splitting** aims to load CSS relevant to a route rather than every rule ever written. Finally the **browser** downloads (or already has) those resources and applies rules to the document.

Do not treat CSS imports as ordinary JavaScript runtime operations. Do not assume every stylesheet always becomes a single output file. This lesson does not change `next.config`, PostCSS, Tailwind, or `cssChunking`.

---

## 4. Importing Global CSS in App Router

The conventional pairing in the App Router is a **root layout** at `app/layout.tsx` and a global stylesheet such as `app/globals.css`. The root layout is required. It must render `html` and `body`. It wraps **the routes that belong to that root**. Nested `page.tsx` files render inside `{children}`.

```tsx
import "./globals.css";
import type { ReactNode } from "react";

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

**Root Layout** is a persistent shell: on client navigation it keeps its state and does not remount for every page. Importing CSS there means the stylesheet is part of the **root module graph**. Descendant pages receive the visual foundations because the **document** those pages render into is the same `html`/`body`, and the browser has loaded the rules — **not** because `children` is a style prop.

Importing CSS does **not** require `"use client"`. Stylesheets are not React hooks. A Server Component layout can import CSS. The educational file `examples/root-layout.tsx` demonstrates the pattern. Next.js recognizes a root layout through **file conventions** (`app/layout.tsx`), not because a file is named `root-layout.tsx`. That example does **not** replace this repository’s real `demo-app/app/layout.tsx`.

An application **can** have **multiple root layouts** when you use route groups that each provide their own `html`/`body` (for example a marketing group and a checkout group). Those roots do **not** wrap each other. Styles imported in one root layout do not automatically become the document of the other tree. Do not imagine a single secret layout above every possible URL.

---

## 5. Global CSS and Route Navigation

Current Next.js App Router documentation states that global styles can be imported into **any layout, page, or component** inside `app`. That is **what the framework permits**. **What is architecturally appropriate** is narrower.

Next.js currently uses React’s built-in stylesheet support to integrate with Suspense. A documented consequence is that stylesheets **are not removed** as you navigate between routes. Rules can **remain loaded** and can **conflict**.

Imagine a flight-search page that imports a stylesheet containing:

```css
button {
  background: navy;
  color: white;
}
```

A booking page later imports:

```css
button {
  background: crimson;
}
```

The user searches, then navigates to booking. Both stylesheets may still be present. Every `button` in the document — including one the search page never intended to share — is now a candidate for both rules. Importing a stylesheet **inside a page does not isolate** its selectors to that page. The import attached the file to the module graph. The selectors still mean “any matching element in the document.”

Official guidance is to use global CSS for **truly global** rules, and to keep import order **predictable** by concentrating CSS imports in a small number of entry modules (typically the root layout). This lesson does **not** guarantee that leaving a route unloads that route’s global CSS; current documentation says the opposite. Verify against the CSS guide for the Next.js version you maintain (here, 16.3.3).

---

## 6. App Router vs Pages Router

**App Router** (this lesson’s focus) loads global CSS from `app/layout.tsx` by convention, and **allows** imports from other `app` files, with the persistence caveat in section 5.

**Pages Router** commonly centralizes application-owned global CSS in **Custom App**, `pages/_app.tsx`:

```tsx
import "../styles/globals.css";

export default function App({
  Component,
  pageProps,
}: {
  Component: React.ComponentType<object>;
  pageProps: object;
}) {
  return <Component {...pageProps} />;
}
```

Pages Router documentation tells you to import global stylesheets in `_app` **because of their global nature and to avoid conflicts**. That restriction is a Pages Router integration rule. It does **not** apply identically to App Router, which explicitly allows global CSS from layouts, pages, and components — while still recommending that you *treat* those files as global.

The following table **complements** the paragraphs; it does not replace them. It compares **where application-owned global CSS is integrated**, not which router you should migrate to.

| Topic | App Router (`app/`) | Pages Router (`pages/`) |
| --- | --- | --- |
| Conventional entry | `app/layout.tsx` (root layout). | `pages/_app.tsx` (Custom App). |
| Where global CSS may be imported | Layouts, pages, and components in `app` (documented). | Application-owned global CSS is centralized in Custom App. |
| Isolation of those rules | Still global selectors; navigation may keep stylesheets loaded. | Still global selectors; Custom App is the conflict-avoidance point. |
| Document shell | Root layout must render `html` and `body`. | `_document` (not `_app`) customizes `html`/`body` when needed. |
| This lesson | Primary focus. | Contrast only; no Pages app is created. |

Conclusion: both routers eventually hand the browser **global** rules. They differ in **which module is the sanctioned import site** and in **how strictly the framework channels those imports**. App Router’s flexibility is not a reason to scatter `button { }` rules across pages.

---

## 7. Understanding the CSS Cascade

A single element can match **many** rules at once. `body`, `button`, `.booking-button`, and `[type="submit"]` might all apply to one control. The browser needs a deterministic way to pick, for each **property**, which **declaration** wins. That algorithm is the **cascade** — the “C” in CSS.

The cascade does not start at “whoever wrote the selector last.” MDN describes a sequence. First, keep rules that **match** the element and whose **media** conditions apply. Then sort by **origin** and **importance**. Origins include the **user-agent** (browser defaults), the **user** (reader styles), and the **author** (your stylesheets). Importance is whether a declaration is normal or marked `!important`. For ordinary author styles, user-agent defaults lose. `!important` in author styles beats normal author styles, but user and user-agent `!important` can still outrank you — which is one reason user stylesheets exist for accessibility.

Within an origin, **cascade layers** (`@layer`) can further order groups of rules. Unlayered author styles win over layered normal styles. This lesson does not require you to adopt layers; you should know they sit **above** specificity in the decision tree.

If origin, importance, and layer are equal, **specificity** compares selector weight (section 8). If specificity is equal, **scoping proximity** can matter for `@scope` (not used in the examples). If those are equal, **source order** applies: the **later** declaration wins.

```css
button {
  color: black;
}

.booking-button {
  color: white;
}
```

A `<button class="booking-button">` matches both. Both are author, normal, unlayered. The class selector has higher specificity than the type selector, so **white** wins even if `button { color: black; }` appears **later** in the file. **The last declaration does not always win.** Source order is the tie-breaker after the earlier criteria are equal.

`!important` raises a declaration in the importance column. Sprinkling it on every conflict trains the stylesheet to shout. The next conflict then needs a louder shout. Use it rarely (for example, overriding a third-party rule you cannot change), never as the default architecture.

---

## 8. CSS Specificity

**Specificity** is a **weight** the cascade uses **after** origin and importance. It is **not** decimal arithmetic. Counting “1.1.0 as one-point-one” is a common mistake: one ID beats any number of classes, because comparison is **column by column**, left to right.

MDN’s three columns are **ID – CLASS – TYPE**:

- **ID**: `#booking-panel` adds `1-0-0`.
- **CLASS**: class selectors (`.flight-card`), attribute selectors (`[type="text"]`), and pseudo-classes (`:hover`, `:focus-visible`) add `0-1-0` each.
- **TYPE**: type selectors (`button`, `h1`) and pseudo-elements (`::before`) add `0-0-1` each.
- **Zero**: `*` and `:where()` (and `:where()`’s arguments) add `0-0-0`. Combinators (` `, `>`, `+`) add no weight.

**Inline styles** (`style="color: red"`) sit in a separate, higher bucket than these selectors for normal author declarations. They are still beaten by `!important` in stylesheets according to the cascade’s importance rules.

Comparisons, assuming equal origin and layer:

`button` is `0-0-1`.  
`.flight-card` is `0-1-0`. The CLASS column is larger, so `.flight-card` beats `button` for a property both set.  
`.flight-card button` is `0-1-1` (one class, one type). It beats `.flight-card` (`0-1-0`) on the TYPE column after CLASS ties.  
`#booking-panel` is `1-0-0`. It beats `.flight-card button` (`0-1-1`) because the ID column is compared first. Four classes still lose to one ID.

Excessively specific selectors (`#app .main .booking form button.primary`) make later overrides painful: you must match or exceed that weight, or use `!important`, or restructure. **Low-specificity base rules** are useful in global stylesheets for that reason.

`:where(h1, h2, h3)` matches those headings but contributes **zero** specificity. A later `.study-page-heading { font-size: … }` (`0-1-0`) can override heading size without fighting `h1` (`0-0-1`) plus extras. The examples use `:where()` for reset-like type rules.

---

## 9. Inheritance

The cascade picks a **declared** value for a property on an **element**. **Inheritance** is a different step: if no cascade value applies, some properties take the **computed value from the parent**. Cascade is “which rule wins on this element.” Inheritance is “if nothing won, does this property copy the parent?”

```css
body {
  color: #1f2937;
  font-family: Arial, sans-serif;
}
```

Text inside a `p` or `span` that does not set `color` typically **inherits** `#1f2937`. The same is true for `font-family` and usually `line-height`. **Not every property inherits.** `margin`, `padding`, `border`, and `background-color` commonly do **not**. A `div` inside `body` does not automatically get `body`’s margin. That is why setting `background-color` on `body` paints the canvas, while setting it on a wrapper may leave margins showing the parent’s background.

```text
Inheritance through a small document tree

html
  └── body   (color, font-family declared)
        ├── h1     (inherits color and font; margin is its own)
        └── main
              └── p  (inherits color and font)
                    └── a  (inherits font; may set its own color)
```

The browser, for an inherited property, walks up until it finds a specified value (or hits the initial value). For a non-inherited property, the **initial** value of that property is used unless a rule specified otherwise.

Keywords:

- **`inherit`**: force this property to take the parent’s computed value, even if it would not inherit.
- **`initial`**: use the property’s initial value (for `display`, that is `inline` for most elements — often surprising).
- **`unset`**: behave as `inherit` if the property inherits, otherwise as `initial`.

**CSS custom properties** declared with `--name` **inherit** by default. A semantic token set on `:root` is available on descendants unless a closer ancestor overrides it. That is why a dark-theme wrapper can retarget `--study-color-text` for its subtree.

---

## 10. CSS Reset and Normalization

Browsers ship **user-agent stylesheets**: default margins on `body` and headings, list bullets and padding, buttons that look like the host OS, form controls with a different font from the page. Those defaults are useful — they make unstyled HTML readable — and they differ slightly across browsers. They also surprise product UI: a “flush to the viewport” marketing page still shows an 8px body margin; a button ignores your typeface.

A **reset** reduces selected defaults so the author stylesheet starts from a known, smaller baseline. **Normalization** (the idea behind libraries such as Normalize.css) aims to make those defaults **consistent across browsers** rather than deleting them. This lesson uses a **restrained reset**, not a “zero everything” sheet.

```css
*,
*::before,
*::after {
  box-sizing: border-box;
}

body {
  margin: 0;
}

button,
input,
select,
textarea {
  font: inherit;
}
```

`box-sizing: border-box` makes `width` include padding and border, which is how most layout math is taught. `body { margin: 0 }` removes the user-agent gap so backgrounds and grids can reach the edges; you then add **intentional** padding on a container. `font: inherit` on form controls pulls them into the document typeface, because many user-agent sheets set a system UI font on inputs.

Removing **all** defaults without understanding them causes accessibility problems. Heading margins communicate hierarchy even before your type scale loads. List semantics remain, but zeroing padding can make lists harder to scan. **Never remove focus outlines without providing an equivalent `:focus-visible` indicator.** Do not disable useful browser behavior (spellcheck, zoom, native form validation) from CSS as a side effect of a reset.

---

## 11. Understanding Design Tokens

Independently built screens accumulate magic numbers: `#1d4ed8` in a button, `#2563eb` in a link, `14px` in one form and `0.875rem` in another, `8px` vs `0.5rem` radii. The product looks accidentally related rather than designed.

**Design tokens** are **named representations of design decisions**. They are not a full design system. They are the vocabulary: “this is the primary action color,” “this is the medium spacing step.”

**Primitive tokens** name a raw visual value: `--study-color-blue-700` is that blue, regardless of role. **Semantic tokens** name a **role**: `--study-color-primary`, `--study-color-surface`, `--study-color-text`. Semantics point at primitives:

```css
:root {
  --study-color-blue-700: #1d4ed8;
  --study-color-primary: var(--study-color-blue-700);
}
```

When branding shifts, you change the primitive or retarget the semantic name. Buttons, links, and focus rings that consume `--study-color-primary` move together. If every rule hard-codes `#1d4ed8`, you will miss one.

Keep this lesson’s tokens at **global CSS foundations**. Do not build a component library here. Naming consistency (`--study-` prefix, `color` / `space` / `font` groups) matters more than the exact palette.

---

## 12. CSS Custom Properties

**CSS custom properties** (often called CSS variables) are properties whose names start with `--`. They are declared in a ruleset and read with `var()`.

```css
:root {
  --study-color-primary: #1d4ed8;
  --study-space-md: 1rem;
}

.study-booking-button {
  background-color: var(--study-color-primary);
  padding: var(--study-space-md);
}
```

**`:root`** is the document root (`html`). Declaring tokens there makes them inheritable across the tree. `var(--study-color-primary)` **substitutes** the computed value of that property on the **element being styled**, after inheritance. A nested rule can override:

```css
.study-theme[data-theme="dark"] {
  --study-color-primary: #93c5fd;
}
```

A button **inside** that subtree still says `var(--study-color-primary)`, but substitution now yields the dark value. That is inheritance of the custom property, then substitution at use time.

**Fallbacks:**

```css
color: var(--study-color-text, #1f2937);
```

The second argument is used when the referenced custom property is **missing or invalid for substitution**. It is **not** a universal fallback for every invalid CSS situation. If `--study-color-text` exists and substitutes to `16px`, `color` then becomes **invalid at computed-value time**; the `var()` fallback is **not** consulted, and `color` follows inherited or initial rules. Use fallbacks for optional tokens, not as a substitute for valid values.

Custom properties are **not JavaScript variables**. They do not close over a snapshot. They participate in the cascade and inherit. The browser resolves them **at runtime** when computing styles, which is why a theme class can change a subtree without rebuilding CSS. This lesson does not introduce Sass variables; those are compile-time substitutions and a later topic.

---

## 13. Application Theming

Because semantic tokens inherit, a **theme boundary** can override roles for a subtree:

```css
.study-theme[data-theme="dark"] {
  --study-color-surface: #111827;
  --study-color-text: #f9fafb;
}
```

Descendants that use `background-color: var(--study-color-surface)` pick up `#111827` without rewriting their rules. That is a reusable visual foundation: cards, forms, and links share the same role names.

**`prefers-color-scheme`** is a **media query** through which the **user agent** can expose whether the user prefers a light or dark **system** scheme:

```css
@media (prefers-color-scheme: dark) {
  :root {
    --study-color-surface: #111827;
  }
}
```

Distinguish three ideas. **System theme preferences** are the OS/browser setting, observable with `prefers-color-scheme`. **Application-selected theme** is a product decision (always light, always dark, or a user toggle). **CSS custom property overrides** are the mechanism that retargets semantic tokens. They can be driven by a class, an attribute, or a media query. This lesson uses a **static** `data-theme="dark"` preview. It does not implement a theme provider, `localStorage`, or JavaScript state.

---

## 14. Responsive Global Styles

**Responsive design** adapts presentation to available space and to user or device characteristics. It is not “a Photoshop file per device.” Tools include **flexible widths**, **`max-width`**, **relative units**, **media queries**, **CSS Grid**, and **Flexbox**.

**Mobile-first** styling writes the **narrow** layout as the default and **adds** complexity in `min-width` queries. **Desktop-first** writes the wide layout first and uses `max-width` to simplify. Mobile-first tends to match “start with one column of flight cards, then add a second column when there is room.”

```css
.study-flight-grid {
  display: grid;
  grid-template-columns: 1fr;
}

@media (min-width: 48rem) {
  .study-flight-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
```

`display: grid` makes the element a grid container. `1fr` is one fractional track — a single column that consumes available space. The media query is true when the **viewport** is at least `48rem` wide. `rem` is relative to the **root** font size, so users who enlarge text also shift the breakpoint — often desirable. `repeat(2, minmax(0, 1fr))` creates two columns that can shrink below their content’s intrinsic size (`minmax(0, …)` avoids a common overflow trap).

Breakpoints should follow **content**: “two cards no longer fit” beats “iPad portrait.” Device names rot; content width does not.

Units, none of them universal:

- **`rem`**: root font size; good for spacing and breakpoints that respect user text size.
- **`em`**: relative to the **element’s** font size; useful in components, easy to compound accidentally.
- **`px`**: used for hairline borders; poor as the only type size because they ignore root scaling if overused on `html`.
- **Percentages**: relative to a containing block; useful for fluid widths.
- **Viewport units** (`vw`, `svh`): relative to the viewport; powerful and easy to make text unreachable.

---

## 15. Accessibility and Global CSS

Styling is part of whether people can **use** the interface. Keyboard users need to **see** focus. Readers need **contrast** and **resizable** text. Motion-sensitive users need fewer non-essential animations. Color-blind users need **status** not communicated by hue alone.

**`:focus-visible`** matches when the user agent believes a **visible** focus indicator is appropriate (typically keyboard, not every mouse click). A global rule on interactive elements:

```css
:where(a, button, input, select, textarea):focus-visible {
  outline: 0.1875rem solid var(--study-color-focus);
  outline-offset: 0.125rem;
}
```

Removing `outline` without this (or an equivalent) hides the caret of keyboard navigation.

**`prefers-reduced-motion`** communicates that the user wants less motion:

```css
@media (prefers-reduced-motion: reduce) {
  .study-button {
    transition: none;
  }
}
```

Apply this to **educational, decorative** transitions — not by blindly setting `* { animation: none !important; }`, which can break necessary state (for example a progress indicator that is the only status channel). The examples only cancel the button’s short color/transform transition.

**Color must not be the only signal.** The flight cards include the word “On time,” not only an amber swatch. CSS **contributes** to accessibility; it does **not** replace semantic HTML, labels, or keyboard behavior. This lesson does **not** claim WCAG conformance. Contrast pairings are chosen to be reasonable; they have not been certified as an audit.

---

## 16. CSS Ordering and Production Builds

When origin, importance, layer, and specificity are equal, **source order** wins. In Next.js, the **order you import styles** in JavaScript/TypeScript is the documented way that order is established. Tokens before foundations before responsive overrides is therefore not a taste preference: `responsive-styles.css` can override `grid-template-columns` on `.study-flight-grid` because it is imported **after** `globals.css`.

Next.js **production** builds **minify** CSS, **chunk** (merge) stylesheets, and **code-split** so a route can load a subset of CSS. **Development** (`next dev`) applies updates through Fast Refresh; CSS updates can appear instantly. Official documentation notes that **CSS ordering can differ between development and production**, and that you should **check `next build`** to verify final order. Production CSS can still load with JavaScript **disabled**; development Fast Refresh **requires** JavaScript.

Do not assume the `tsx` execution of a React component proves visual CSS. Do not change `cssChunking`, PostCSS, or Tailwind in this repository. Contain global imports in a small number of entry files so formatters that **sort imports alphabetically** cannot silently reorder tokens after utilities. Next.js recommends turning off such auto-sort for CSS import order.

---

## 17. Organizing Global CSS

As the airline app grows, one `globals.css` becomes a junk drawer. A conceptual split:

```text
styles/
├── tokens.css      Design tokens (primitives and semantic roles)
├── reset.css       Restrained user-agent adjustments
├── base.css        Document typography, links, focus
├── typography.css  Heading scale, lede, captions
└── utilities.css   Small, truly global helpers (if any)
```

**Tokens** have no component selectors. **Reset** only undoes selected defaults. **Base** sets document-wide element rules. **Typography** can live with base if the file stays short. **Utilities** are easy to abuse; a global `.mt-4` copied across the app is how a utility framework is invented by accident.

Splitting **helps** when files have one job and a documented import order. **Excessive** splitting makes order impossible to remember and duplicates `@media` blocks. Prefer a handful of files imported from the root layout, as this lesson’s three CSS files do.

**Prefixed class names** (`.study-flight-card`) reduce accidental collisions with third-party CSS. Prefixing is a **convention**. It is **not** automatic scoping. Two features can still both invent `.study-card`. Global CSS remains global.

Principle: **use Global CSS for truly global responsibilities.** Use component-level mechanisms (later: CSS Modules, Tailwind, and others) for isolated, feature-specific appearance. Do not implement those mechanisms in this folder.

---

## 18. Professional Architectural Scenario

Consider a public landing page, flight search, booking, passenger form, payment summary, and confirmation page.

**Share globally:** application typography; semantic color tokens; spacing steps; form-control font inheritance; `:focus-visible`; document background; a content-width container; reduced-motion policy for decorative transitions. Those decisions should not be re-litigated per route.

**Keep closer to the feature:** flight-card chrome (if it diverges from the generic card), passenger-selector internals, payment-form column logic that only exists on checkout, a seat-map grid. Those change on their own schedule. Putting them in the same global sheet as `body { font-family }` couples unrelated deploy cycles: a seat-map tweak can regress confirmation-page buttons through a shared `button` selector.

Maintainability is **predictability**: a new engineer should know where a color token lives and where a seat-map cell lives. Reuse is **tokens and patterns**, not one 4,000-line CSS file. Design consistency comes from **semantic tokens** and a short list of global element rules, not from copying hex values. This lesson does not implement the airline system; the examples are a slice (search-like cards, a static form, a dark-theme preview).

---

## 19. Common Mistakes and Misconceptions

**1. Global CSS is automatically scoped to the component importing it.**  
Incorrect because the browser matches selectors against the document. The correct model is: the import only **loads** the sheet. Implication: a `button` rule in a widget file can restyle the site header.

**2. Every stylesheet must be imported from Root Layout in App Router.**  
Incorrect because App Router **allows** imports from layouts, pages, and components. The correct model is permission versus architecture. Implication: you *may* import from a page; you *should* still treat those rules as global and usually centralize them.

**3. The last CSS rule always wins.**  
Incorrect because origin, importance, layers, and specificity precede source order. Implication: moving a line to the bottom of the file will not beat an ID selector.

**4. Every CSS property is inherited.**  
Incorrect because margin, padding, border, and background typically are not. Implication: setting `padding` on `body` does not pad every descendant.

**5. CSS custom properties are identical to JavaScript variables.**  
Incorrect because they inherit, cascade, and substitute at computed-value time. Implication: a parent can change `--study-color-text` for a subtree without a JS render.

**6. Removing focus outlines is harmless.**  
Incorrect because keyboard users lose their cursor in the UI. Implication: if you restyle focus, use `:focus-visible` (or equivalent) with a visible indicator.

**7. `!important` is the preferred solution for style conflicts.**  
Incorrect because it fights the cascade instead of using specificity and order. Implication: each `!important` raises the stakes for the next override.

**8. Global styles always unload when navigating away from a route.**  
Incorrect; Next.js currently documents that stylesheets **are not removed** during App Router navigation. Implication: page-level global `button` rules accumulate.

**9. Responsive design requires a separate layout for every device.**  
Incorrect because flexible grids and a few content-driven breakpoints usually suffice. Implication: you do not need an iPhone layout file and an iPad layout file.

**10. CSS imports require Client Components.**  
Incorrect because layouts and Server Components can import CSS. Implication: do not add `"use client"` “so styles work.”

**11. Global CSS requires installing an additional styling library.**  
Incorrect because Next.js processes CSS imports natively. Implication: this lesson adds no packages.

**12. Development stylesheet ordering always matches production.**  
Incorrect; Next.js documents that ordering can differ and should be verified with `next build`. Implication: a bug that exists only in production CSS order is still a CSS bug.

```css
/* Incorrect mental model (documentation only): */
/* .page-imported-sheet { } is NOT limited to that page. */
```

---

## 20. Consolidation and Key Takeaways

React describes structure; CSS describes presentation. **Global CSS** is presentation whose selectors are **not** confined by the import site. Next.js discovers those files through the **module graph**, processes them with its bundler, and lets the **browser** run the **cascade**. The App Router conventionally imports them from the **root layout**; it **allows** other import sites but **does not unload** those sheets on navigation, so truly global rules should be centralized. Pages Router channels application-owned global CSS through **Custom App**. The cascade uses origin, importance, layers, specificity, proximity, then source order — not “last line wins.” Specificity is **ID–CLASS–TYPE**, not decimal. Inheritance is not the cascade. Resets should be restrained. **Design tokens** and **custom properties** give runtime, inheritable names to decisions, which is enough to preview a dark subtree without a JavaScript theme provider. Responsive CSS starts from the content’s narrow form. Accessibility needs visible focus, reasonable contrast, labels, and reduced-motion hooks — CSS helps, it does not replace semantics. Production minifies and splits CSS; verify order there.

Takeaways:

1. Global CSS matches the document by selector, not by React component identity.
2. `import "./globals.css"` is a bundler dependency, not a JavaScript function call, and does not require `"use client"`.
3. Root Layout is the conventional App Router entry; file conventions, not `root-layout.tsx` as a name, register it.
4. App Router may keep stylesheets loaded across client navigations; do not rely on unload.
5. Pages Router centralizes application-owned global CSS in `_app`; that rule is not copied verbatim onto App Router.
6. Cascade order is origin/importance/layers, then specificity, then source order.
7. Specificity compares ID, then class/attribute/pseudo-class, then type; `:where()` is zero.
8. Inherited properties (color, font) differ from non-inherited ones (margin, background).
9. Semantic tokens (`--study-color-primary`) should consume primitives; `var()` substitutes at the element, with a fallback only when the custom property itself cannot substitute.
10. Mobile-first `min-width` queries should follow content; `prefers-reduced-motion` should target non-essential motion.
11. Keep global imports ordered and centralized; confirm production CSS, not only `next dev`.
12. Prefixes reduce collisions; they do not scope. Leave component-specific styling to later mechanisms.

## References

- [Next.js CSS](https://nextjs.org/docs/app/getting-started/css)
- [Next.js Layouts and Pages](https://nextjs.org/docs/app/getting-started/layouts-and-pages)
- [Next.js Pages Router CSS](https://nextjs.org/docs/pages/getting-started/css)
- [MDN CSS cascade](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_cascade/Cascade)
- [MDN specificity](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_cascade/Specificity)
- [MDN inheritance](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_cascade/Inheritance)
- [MDN custom properties](https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties)
- [MDN media queries](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries/Using_media_queries)
- [MDN :focus-visible](https://developer.mozilla.org/en-US/docs/Web/CSS/:focus-visible)
- [MDN prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)
