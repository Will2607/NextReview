# CSS Modules in Next.js

The Global CSS lesson established that a stylesheet imported into a Next.js module is still, from the browser’s point of view, a set of **selectors that match the document**. A class named `card` in one feature and a class named `card` in another feature are the **same** class if both sheets are global. That is useful for typography and tokens. It becomes a maintenance problem as soon as independently built UI starts sharing everyday names.

This lesson studies **CSS Modules** in **Next.js 16** App Router with **React 19**. The App Router demo in this repository uses Next.js **16.3.3**. CSS Modules are **supported natively**. There is no extra library to install and this collection does not change `next.config`, PostCSS, or the bundler. Next.js 16 uses **Turbopack** by default for `next dev` and `next build`; webpack remains available behind `--webpack`. The examples stay inside this folder. They are not wired into `demo-app`.

---

## 1. Why Component-Level Styling Is Necessary

An airline product grows by adding **components**, not by rewriting one stylesheet. Flight cards, booking buttons, passenger forms, payment summaries, and navigation are often owned by different people, on different schedules, with different visual requirements. Those teams still reach for short, honest class names: `.card`, `.title`, `.button`, `.container`, `.description`. The names describe **roles inside a component**. They are not globally unique product identifiers.

If those files are **global** CSS, the name is the contract with the entire document.

```css
/* FlightCard.css — global */
.card {
  background-color: blue;
}

/* PaymentCard.css — also global */
.card {
  background-color: red;
}
```

When both stylesheets load, every element with `class="card"` matches **both** rules. Origin, importance, and specificity are equal (two class selectors, `0-1-0`). The **cascade** then uses **source order**: whichever `.card` rule appears later in the combined CSS wins. Flight cards can turn red because a payment feature imported last. The reverse is equally possible after a refactor that changes import order. Next.js documents that production CSS **ordering can differ** from development, which makes this class of bug harder to notice locally.

Manually prefixing every class (`flight-card-title`, `payment-card-title`, …) works until the prefix is forgotten, copied, or collapsed by a well-meaning “cleanup.” It also couples the CSS vocabulary to a global namespace the browser never asked you to curate.

**CSS Modules** exist to reduce **accidental naming collisions** by transforming **local** class identifiers during the **build**, and by giving the component a **mapping** so it never has to guess the generated string. They do not abolish the cascade. They change **which class names** the cascade sees.

---

## 2. What Are CSS Modules?

**CSS Modules** are ordinary CSS files processed by tooling so that **local class identifiers** become **differentiated identifiers** in the output, and so that JavaScript receives an object that maps the names you wrote to the names the browser will see.

Next.js identifies a CSS Module by **file name**:

```text
ComponentName.module.css
```

The `.module.css` suffix is the convention. A file named `globals.css` is treated as **global** CSS. A file named `FlightCard.module.css` is treated as a **module**. That difference is a **build-time** classification, not a new CSS dialect.

**Global CSS** uses class names as they appear in the source: `.card` in the file is `.card` in the document. **CSS Modules** rewrite **local** class selectors so that `.card` in `FlightCard.module.css` is not the same token as `.card` in `BookingButton.module.css`.

You still write **standard CSS**: selectors, properties, pseudo-classes, media queries, Grid, Flexbox, custom properties, and animations. Existing CSS knowledge applies. What changes is the **identity** of local class names and the **way React refers to them** (`styles.card` instead of `"card"`). Type selectors such as `button` remain global unless you wrap them in a local class. CSS Modules are not a replacement language; they are a **naming and mapping** layer on top of CSS.

---

## 3. Understanding Local Scope

**Local scope** in CSS Modules means: class identifiers you write in a `.module.css` file are **local to that file’s mapping** unless you explicitly mark them global. Two modules can both define `.title` because the build emits **different** final class strings.

Illustrative output — **not** a guaranteed format:

```text
FlightCard.module.css   .title  →  FlightCard_title_a1b2
BookingButton.module.css .title  →  BookingButton_title_c3d4
```

The real pattern depends on the **bundler**, the **framework version**, and whether you are in **development or production**. Hashes change. File-name prefixes may appear or vanish. **Never** copy a generated string into JSX. Always go through the mapping (`styles.title`). If you hard-code `FlightCard_title_a1b2`, the next build can break the component silently.

The browser still sees **ordinary class selectors**. There is **no Shadow DOM**. There is **no** styling or security boundary that stops inheritance, a global `button { }` rule, or a later `!important`. Local scope is a **collision-reduction** technique: it makes accidental identical *names* unlikely. It does not hide the element from the rest of CSS.

---

## 4. How CSS Modules Work During Compilation

A component starts with a **static import**:

```ts
import styles from "./FlightCard.module.css";
```

That statement is a **dependency** in the **module graph**, the same idea as in the Composition and Global CSS lessons. It is not a function that “runs CSS.” Next.js and the bundler discover `FlightCard.module.css` because a JavaScript/TypeScript module imported it.

Conceptual sequence:

```text
From local class to painted pixels

1. Author writes .card { … } in FlightCard.module.css
        |
        v
2. FlightCard.tsx imports the .module.css file
        |
        v
3. Next.js classifies the file as a CSS Module
        |
        v
4. Bundler (Turbopack by default) transforms local identifiers
        |
        v
5. Generated selectors enter a CSS resource
   Mapping object: { card: "…generated…" }
        |
        v
6. React renders className={styles.card}
        |
        v
7. HTML + stylesheet resources reach the browser
        |
        v
8. Browser matches generated selectors and paints
```

**React** assigns the string in `className` onto the DOM node. It does not rewrite CSS. **Next.js** decides that `.module.css` is a CSS Module and integrates the result with App Router rendering (including Server Components). The **bundler** performs the identifier transform and emits CSS chunks. **Turbopack** documents native CSS Module support via **Lightning CSS**. **Webpack** (and Rspack, when configured) can also process CSS Modules; this lesson does not switch bundlers or treat one implementation’s hash format as a contract. The **browser** remains the engine that matches selectors and runs the cascade.

Do not treat this pipeline as undocumented internals you must replicate. The stable contracts are: `.module.css` is local by default; the import is a string mapping; the browser sees ordinary CSS.

---

## 5. Importing and Applying CSS Modules

```css
/* FlightCard.module.css */
.card {
  padding: 1rem;
  border-radius: 8px;
  background-color: white;
}

.title {
  font-size: 1.25rem;
  font-weight: 600;
}
```

```tsx
import styles from "./FlightCard.module.css";

export function FlightCard() {
  return (
    <article className={styles.card}>
      <h2 className={styles.title}>Lima to London</h2>
    </article>
  );
}
```

`styles` is the **mapping object**. `styles.card` is the **generated class-name string** for the local identifier `card`. `className="card"` would set the **global** class `card`, which this module did **not** emit under that name. React then outputs something like:

```html
<article class="FlightCard_card_x7k2">
  <h2 class="FlightCard_title_x7k2">Lima to London</h2>
</article>
```

Those identifiers are **illustrative**. The stylesheet contains a matching `.FlightCard_card_x7k2` (or whatever the bundler chose). The browser matches that selector to the element. If `styles.card` is `undefined` because of a typo, React may omit the class or stringify `undefined`; the element simply will not get the intended rules. TypeScript may not catch that typo (section 17).

---

## 6. Naming Conventions

Because collisions are handled by the transform, local names can stay **short and semantic**: `.card`, `.title`, `.description`, `.price`, `.actions`, `.statusBadge`. Name the **role**, not last week’s paint color.

`.blueText` becomes a lie when the fare turns black in a dark theme. `.flightPrice` still describes the price. When the visual treatment changes, the identifier can stay.

**camelCase** in CSS (`.statusBadge`) maps cleanly to `styles.statusBadge` in JavaScript. **kebab-case** (`.status-badge`) requires a computed property: `styles["status-badge"]`. Both are valid. Pick one convention per codebase. Mixing them makes reviews noisy and typos easier.

You do **not** need a global prefix on every local class. Prefixes still help in **global** CSS (the previous lesson’s `study-` names). Inside a module, `.card` is enough. Consistency matters more than decorating every identifier.

---

## 7. Dynamic Class Names

A booking control is not one appearance. It may be **primary**, **secondary**, or **disabled**. Those are **variants** of one component, not three unrelated widgets.

```ts
type ButtonVariant = "primary" | "secondary";

const variantClass =
  variant === "primary" ? styles.primary : styles.secondary;
```

Evaluation order: read `variant`; if it is the literal `"primary"`, use the mapping entry for `primary`; otherwise use `secondary`. The union type makes `"Primary"` or `"tertiary"` a compile-time error at the **prop** boundary. It does not generate CSS. The module already contains `.primary` and `.secondary`. Selecting a class only changes **which existing rules match** the element on this render.

Disabled appearance should use the **HTML** `disabled` attribute and the CSS `:disabled` pseudo-class when possible. That is document state, not React state.

A Client Component *may* toggle classes from `useState` (for example a pressed “saved fare” toggle). `"use client"` is required because of **hooks and events**, not because CSS Modules are involved. The practical examples in this folder stay on props so they remain Server Components.

---

## 8. Combining Multiple CSS Classes

An element often needs a **base** class (shared geometry) and a **variant** class (color, border).

```tsx
className={`${styles.button} ${styles.primary}`}
```

`styles.button` is padding, radius, font, cursor. `styles.primary` is fill and contrast. The template literal inserts a **space-separated** `class` attribute. Equivalently:

```tsx
[styles.button, variantClass].join(" ")
```

`join` is useful when the list is built from an array (optional extra classes, skipping `undefined`). This lesson does **not** install `clsx` or `classnames`.

The **order of tokens in the HTML `class` attribute does not decide the cascade.** `class="primary button"` and `class="button primary"` are the same set of classes. If `.button` and `.primary` both set `background-color`, **CSS source order** (and the rest of the cascade) decides, not the order in JSX. Put shared declarations on the base class and conflicting paint on the variant so you are not relying on chunk order.

**`composes`** is a CSS Modules **source** feature: a local class can declare that it also **is** another local class. Implementations that support it **export multiple class names** for the composed identifier, so `styles.primary` might be the string `"BookingButton_primary_aa BookingButton_button_aa"`.

```css
/* Conceptual; see Turbopack notes below. */
.primary {
  composes: button;
  background-color: blue;
}
```

The CSS Modules specification requires `composes` **before** other declarations in that block, forbids composing non-class selectors, and treats **circular** composition as undefined or an error. **Turbopack** (Next.js 16 default) supports `composes` between **`.module.css` files**. Composing from a global `.css` file is **not** treated as a module under Turbopack (webpack historically did). This lesson’s `BookingButton` **combines classes in TypeScript** so the example does not depend on `composes` export shape. A commented illustration lives in `BookingButton.module.css`. Do not enable extra config to turn composition on.

---

## 9. CSS Modules and the Cascade

A generated class is still a **class selector**. Global type selectors still match the element.

```css
/* global */
button {
  color: black;
}

/* CSS Module */
.button {
  color: white;
}
```

The rendered control is a `button` **and** has the generated class. Both rules match. For normal author styles, unlayered, the class (`0-1-0`) beats the type (`0-0-1`), so **white** typically wins — not because the module “isolated” the button, but because **specificity** says so. If a global rule used an ID, `!important`, or a later equally specific class, the story changes. Origin, importance, cascade layers, specificity, then source order still apply (Global CSS lesson). `!important` remains a last resort, not an architecture.

Local transformation solves **“two files both named this class.”** It does not solve **“a type selector and a class disagree”** or **“two modules set the same property on a child they both match.”**

---

## 10. CSS Modules and Inheritance

Global foundations and modules are meant to **stack**.

```css
body {
  font-family: Arial, sans-serif;
  color: #1f2937;
}
```

A `p` inside `FlightCard` that never sets `font-family` still **inherits** Arial. The class on the card is a **local identifier**. Inherited **property values** travel down the tree regardless of how the class was generated. If the module sets `color` on `.title`, that **declared** value wins for that element via the cascade; siblings may still inherit from `body`.

```text
Document tree (inheritance vs local classes)

html
  └── body                    font-family and color declared (global)
        └── section.list      local class from FlightList.module.css
              └── article.card  local class from FlightCard.module.css
                    └── p.route inherits body color unless .route sets color
```

This is why CSS Modules are compatible with a global reset, type scale, and tokens. Local files should not re-declare the entire design system on every card.

---

## 11. Integrating Global CSS and CSS Modules

A practical split:

**Global CSS:** document typography, restrained reset, shared design tokens, base colors, focus policy at the document level.

**CSS Modules:** component layout, component spacing, variants, component-specific breakpoints, interactive visuals for that control.

Airline example: `:root` (or a theme wrapper) defines `--study-color-primary` and `--study-space-md`. A module consumes them:

```css
.card {
  padding: var(--study-space-md, 1rem);
}
```

Custom properties are **not** isolated because they appear inside a module. `--study-space-md` is looked up on the **element** (then ancestors) at computed-value time. If nothing in the tree defines it, the **`var()` fallback** (`1rem`) is used. The examples in this folder always pass fallbacks so they do **not** import or modify the previous lesson’s stylesheets.

---

## 12. Using Global Selectors with `:global()`

Sometimes a component wraps a third-party node that still uses a **global** class, for example `.external-widget`. CSS Modules would otherwise rewrite that identifier. **`:global()`** marks part of a selector as global.

```css
/* Documentation only — no widget is installed. */
.container :global(.external-widget) {
  margin-top: 1rem;
}
```

`.container` remains **local** (transformed). `.external-widget` keeps its **global** name. The compound selector matches an `.external-widget` **descendant of** this component’s container, which limits reach compared with a bare `.external-widget { }` in a global sheet.

Unrestricted `:global(.button) { }` inside a module recreates the collision problem the module was meant to avoid. **Turbopack** documents that **standalone** `:global` / `:local` **pseudo-classes** (the form `:global .x` without parentheses) are **not** supported; the **function** form `:global(...)` is. Webpack’s historical CSS Modules loader accepted more legacy syntax. Do not assume every CSS Modules feature is identical on every bundler. This lesson does not install an external widget or change configuration.

---

## 13. Pseudo-Classes and Pseudo-Elements

Local classes compose with ordinary CSS extras:

- `.button:hover` — pointer is over the enabled control.
- `.button:focus-visible` — user-agent believes a focus ring should show (typically keyboard).
- `.button:active` — the control is being activated.
- `.button:disabled` — the `disabled` attribute is present.
- `.card::before` — a generated box before the card’s content (not used in the examples).

The **class** part is transformed. The **pseudo-class** keeps its CSS meaning. `BookingButton.module.css` styles hover and active only when the button is **not** `:disabled`, and always paints a visible `:focus-visible` outline. Those rules do **not** require a Client Component. React state is for application meaning (“this fare is selected”). CSS state is for “the pointer is down.” Do not remove focus outlines without an equivalent indicator.

---

## 14. Responsive Component Styles

A **list** knows how many columns it should use. A **card** should not. Putting the grid in `FlightList.module.css` keeps the breakpoint next to the component that owns the layout.

```css
.list {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
}

@media (min-width: 48rem) {
  .list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
```

The default is **one** column (mobile-first). At `48rem` and up, two tracks. `minmax(0, 1fr)` lets a track shrink below intrinsic content width so a long route string does not blow the grid. `gap` is spacing **between** cards, owned by the list. Inside the media query, `.list` is **still local**; the query does not globalize the class.

Do not read `window.innerWidth`. Do not add a resize hook. The examples use CSS only.

---

## 15. Local Animations

CSS Modules implementations **often** treat `@keyframes` names as local, rewriting both the `@keyframes` identifier and `animation-name` references so two modules can both define `fadeIn`. That behavior is **implementation-dependent**. Treat hashed animation names like hashed classes: never hard-code them.

```css
/* Documentation only — not applied to FlightCard. */
@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.card {
  animation: fadeIn 200ms ease-out;
}
```

If you add motion, honor **`prefers-reduced-motion`**. The working `BookingButton` already disables its short transition under that query. This lesson does not add an animation library. Motion stays secondary to naming, mapping, and composition.

---

## 16. Server Components and Client Components

CSS Modules can be imported from **either** Server or Client Components. `FlightCard.tsx` imports `./FlightCard.module.css` with **no** `"use client"`. The stylesheet is a build dependency, not a hook.

A Client Component that **toggles** a class from `useState` needs `"use client"` because of **client-side behavior**. Hydration then attaches events to the server-rendered HTML. The CSS was already in the document (or in a chunk associated with the route). Confusing CSS processing with hydration leads people to sprinkle `"use client"` “so styles work.” They already work on the server-rendered markup.

The practical files in this folder remain Server Components: props in, HTML out, no event handlers.

---

## 17. TypeScript and CSS Modules

Next.js ships TypeScript support so `import styles from "./FlightCard.module.css"` type-checks. The default mapping is typically an object of **string** values. You should use `styles.card`, never a handwritten generated name.

That default declaration often types the mapping as a **string index** (`{ readonly [key: string]: string }` or equivalent). A typo such as `styles.titel` may **not** fail `tsc`. The mapping still returns `undefined` at runtime. **Verify** that every `styles.*` key exists in the `.module.css` file. Optional tools can generate **per-class** types from CSS; this lesson does **not** install them, does **not** add `.d.ts` files, and does **not** change `tsconfig.json`.

---

## 18. Development and Production Behavior

In **development**, editing a CSS Module is intended to update through **Fast Refresh** without a full reload. JavaScript is required for that live pipeline.

In **production**, Next.js **minifies** CSS and **chunks** (merges) stylesheets into **many** code-split files associated with routes. A CSS Module is **not** a promise of one HTTP request per component. Import **order** in JavaScript still influences CSS order (Turbopack follows JS import order for otherwise unordered CSS Modules). Generated identifiers **differ** across environments. Local naming does **not** remove ordering bugs when two modules set the same property on the same element.

Verify important visuals with `next build` in a disposable app. Do not change `cssChunking`. Do not claim CSS Modules are “faster” without measurement; they mainly change **authoring and collisions**, not physics.

---

## 19. Organizing CSS Modules in Large Applications

**Colocation** puts the stylesheet next to the component that owns it:

```text
components/
├── FlightCard/
│   ├── FlightCard.tsx
│   └── FlightCard.module.css
├── BookingButton/
│   ├── BookingButton.tsx
│   └── BookingButton.module.css
└── FlightList/
    ├── FlightList.tsx
    └── FlightList.module.css
```

Discoverability improves because “where is the card padding?” has one folder. Ownership is clearer in code review. Deleting a feature can delete its CSS. This lesson keeps files flat under `examples/` for a short import path; the diagram is the production habit.

**Global** tokens, reset, and document type stay global. Copying `#1d4ed8` into every module recreates the inconsistency tokens were meant to stop. A healthy split:

- **Global design tokens** — roles and primitives.
- **Reusable UI components** — `BookingButton` with variants.
- **Feature components** — `FlightCard` for search results.
- **Feature CSS Modules** — only what that feature uniquely needs.

This is not a design system and not a component library. It is a file-ownership rule.

---

## 20. Professional Architectural Scenario

```text
FlightList (layout, heading, actions)
        |
        +-- FlightCard (route, cabin, price chrome)
        |
        +-- BookingButton (variants, focus, disabled)
```

**FlightCard** displays one published itinerary. Its CSS may change when the card design changes. **BookingButton** is a reusable control with primary/secondary paint and accessible states. **FlightList** arranges cards and shows example actions. The list **must not** import `FlightCard.module.css` to “nudge” a title. That would couple the parent to private selectors that the card is free to rename.

Intentional customization belongs on **typed variants**, optional `className` props the child **merges on a public root**, shared **tokens**, and **component APIs** — not on reaching into `styles.title` from outside. That architecture scales to teams who never open each other’s CSS files.

---

## 21. Common Mistakes and Misconceptions

**1. CSS Modules completely isolate components from external CSS.**  
Incorrect: there is no Shadow DOM. Global `button` rules, inheritance, and `!important` still apply. Implication: keep document-level type selectors restrained.

**2. CSS Modules require an additional styling library.**  
Incorrect: Next.js processes `.module.css` natively. Implication: this lesson adds no packages.

**3. Generated class names should be written manually in JSX.**  
Incorrect: hashes change. Implication: only `styles.localName`.

**4. Local class-name scope replaces the CSS cascade.**  
Incorrect: the cascade still picks declarations. Implication: equal-specificity conflicts remain ordering bugs.

**5. The last class in the `className` attribute always wins.**  
Incorrect: HTML class order is not source order. Implication: put conflicting paint in CSS files, not in template-literal order.

**6. CSS Modules prevent inheritance.**  
Incorrect: inherited properties still flow. Implication: rely on global `font-family`; do not re-set it on every module unless you mean to.

**7. CSS Modules automatically provide strongly typed individual class names.**  
Incorrect: default TS mappings often allow any string key. Implication: a typo may ship.

**8. CSS imports require Client Components.**  
Incorrect: Server Components can import `.module.css`. Implication: `"use client"` is for client behavior.

**9. Global design tokens cannot be used inside CSS Modules.**  
Incorrect: `var(--token, fallback)` works. Implication: tokens stay global; modules consume them.

**10. Every CSS Module becomes a separate stylesheet network request.**  
Incorrect: production chunks merge CSS. Implication: do not count files as requests.

**11. Using `:global()` is always harmless.**  
Incorrect: it reintroduces global names, and standalone `:global` is unsupported on Turbopack. Implication: prefer `:global(.name)` under a local ancestor, rarely.

**12. Development CSS ordering always matches production.**  
Incorrect: Next.js documents differences. Implication: check `next build`.

**13. CSS Modules guarantee better runtime performance.**  
Incorrect: they mainly prevent name collisions. Implication: measure if you care about bytes and paint.

```tsx
/* Incorrect (documentation only): */
/* <article className="FlightCard_card_a1b2"> */
```

---

## 22. Consolidation and Key Takeaways

Global class names collide because the browser matches names, not React files. CSS Modules transform **local** class identifiers, export a **mapping**, and leave **standard CSS** otherwise intact. React applies `styles.card`; the bundler (Turbopack by default, Lightning CSS) emits differentiated selectors; the browser still runs the **cascade** and **inheritance**. Variants are **selected** classes, not generated CSS. Combining classes in JSX is not `composes`. Global tokens with `var()` fallbacks keep modules independent of a particular `globals.css`. Lists own grids; cards own chrome; buttons own variants. Server Components may import modules. Production minifies and splits CSS; hashes are not an API.

Takeaways:

1. CSS Modules reduce accidental class-name collisions; they do not create a Shadow DOM.
2. `.module.css` is the Next.js signal; no extra library is required.
3. `styles.card` is a generated string; never hard-code the hash.
4. Two files may both define `.title`; the browser sees two different class selectors.
5. Variant unions select among existing rules; they do not emit CSS per render.
6. `class` attribute order is not the cascade; source order and specificity still win.
7. `composes` is a CSS Modules export feature with bundler limits; this lesson combines classes in TypeScript.
8. Global type selectors, inheritance, and tokens still affect module-styled elements.
9. `:global(...)` is the Turbopack-supported function form; use it sparingly under a local ancestor.
10. Pseudo-classes and media queries stay ordinary CSS on transformed classes; they do not require `"use client"`.
11. Colocate modules with components; keep tokens and reset global.
12. Verify generated names, focus rings, and grid breakpoints in a browser and in production CSS, not with `tsx`.

## References

- [Next.js CSS](https://nextjs.org/docs/app/getting-started/css)
- [Next.js Turbopack](https://nextjs.org/docs/app/api-reference/turbopack)
- [Next.js Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [CSS Modules](https://github.com/css-modules/css-modules)
- [CSS Modules local scope](https://github.com/css-modules/css-modules/blob/master/docs/local-scope.md)
- [CSS Modules composition](https://github.com/css-modules/css-modules/blob/master/docs/composition.md)
- [React DOM common components](https://react.dev/reference/react-dom/components/common)
- [MDN CSS cascade](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_cascade/Cascade)
- [MDN specificity](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_cascade/Specificity)
- [MDN custom properties](https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties)
- [MDN media queries](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries/Using_media_queries)
