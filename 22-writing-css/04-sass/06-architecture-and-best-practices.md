# Architecture and Best Practices

## Scalable styling architecture

A large airline booking product needs **shared tokens**, **minimal global foundations**, and **component-owned presentation**. Sass is useful when those layers need compile-time structure. It is harmful when it becomes a second, undocumented language of nested selectors and clever mixins.

**Global styles** own reset, document type, and CSS custom properties seeded from tokens. **Component styles** own flight cards, fare pickers, summaries, checkout, and payment chrome. **Design tokens** are the public vocabulary. **Reusable primitives** are mixins or shared classes, not copy-paste.

A **public styling API** is the `@forward` index: consumers depend on `ds.space("md")`, not on internal map shapes. **Encapsulation** comes from CSS Modules for class names and from Sass modules for compile-time members.

## Compile-time and runtime theming

Compile-time themes swap Sass configuration (`@use ... with`) and rebuild. Runtime themes change CSS custom properties on `:root` or a wrapper. Seed custom properties from Sass tokens, then let the cascade do runtime work.

## Shared responsive conventions

One breakpoint mixin (`from-md`) keeps `48rem` from drifting. Components still own **which** layout changes at that width.

## Accessibility

Keep visible `:focus-visible` styles. Do not encode status by color alone; fare names remain text. Sass cannot fix missing labels. Contrast is a design review, not a mixin side effect. This collection does not claim WCAG certification.

## Output size, maintainability, dependencies, build cost

Mixin inclusion copies CSS. Deep nesting inflates selectors. `@use` graphs should stay acyclic. Sass adds a compile step and a dependency (`sass`). That cost is justified when the design system needs it, not when a page has twelve rules.

Consistency across teams comes from tokens and a short public API, plus code review that rejects new global selectors in component files.

## Anti-patterns

**Excessive nesting** creates specificity traps. **Overly specific selectors** (`#app .card .title`) fight later overrides. **Unnecessary mixins** wrap a single declaration. **Repeated CSS output** follows from including large mixins everywhere a class would do. **Excessive abstraction** hides simple CSS behind functions. **Global style pollution** happens when component files emit unscoped element selectors. **Circular `@use`** breaks the module graph. **`!important`** is not a Sass feature to lean on. **Unrelated responsibilities** in one partial make ownership unclear. **Using Sass when native CSS is enough** adds tooling without benefit.

## Organizing an airline booking application

- **Design tokens:** `_tokens.scss`, forwarded by the design-system index.
- **Global styles:** `globals.scss` — reset, type, custom properties.
- **Flight search:** `FlightCard.module.scss` and search-form modules.
- **Fare selection:** modules that call `fare-color()` for category accents.
- **Booking summary:** `BookingSummary.module.scss` for totals.
- **Checkout:** layout modules; do not restyle payment iframes globally.
- **Payment:** isolated component modules; keep third-party CSS global only where required.

## Comparison of approaches

| Approach | Organization | Collision control | Theming |
| --- | --- | --- | --- |
| Global CSS | Document selectors. | Naming discipline. | Custom properties. |
| CSS Modules | Colocated `.module.css`. | Hashed class names. | Custom properties. |
| Sass | `.scss` authoring features. | None by itself. | Compile-time tokens; seed `--*`. |
| Sass Modules | `.module.scss`. | Same hashing as CSS Modules. | Tokens + modules. |
| Tailwind CSS | Utility classes in markup. | Utilities are global by design. | `@theme` and `dark:`. |
| CSS-in-JS | Styles in JavaScript modules. | Library-dependent. | Runtime JS themes. |

CSS-in-JS is mentioned only for comparison. It is a later roadmap topic and is not developed here.

## When to choose Sass

Choose Sass when a team already maintains a Sass design system, needs compile-time maps and checked token lookups, or authors CSS Modules in SCSS. Skip Sass when native CSS variables, nesting, and modules already express the design, or when the project standard is Tailwind. Sass is **not** universally superior to modern CSS or Tailwind.

## Conceptual review

Sass compiles to CSS. CSS Modules scope class names. Next.js wires both into the App Router build, with Turbopack as the default bundler. Scalable architecture still depends on tokens, shallow selectors, global foundations, and component ownership. The preprocessor is a tool in that architecture, not the architecture itself.
