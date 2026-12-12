# Variables and Nesting

## Sass variables

A **Sass variable** stores a value under a name that starts with `$`. It exists so authors can name a brand color or spacing step once and reuse it. Declaration looks like a property: `$primary-color: #1746a2;`. Use is interpolation into values: `color: $primary-color;`.

Sass identifiers treat hyphens and underscores as the same name (`$font-size` equals `$font_size`). Prefer one convention; this collection uses hyphens.

Variables resolve at **compile time**. The output contains `#1746a2`, not `$primary-color`.

## Scope

A variable declared at the **top level** of a module is visible later in **that module**. A variable declared **inside a block** is local to that block. A local variable may **shadow** a module-level name without changing the outer value. Members loaded with `@use` are visible only in the file that loaded them, under a namespace.

`!default` assigns a value only if the variable is unset or `null`. Libraries use it so consumers can configure tokens. With the module system, configuration is `@use "tokens" with ($brand-primary: #123a86);` and only top-level `!default` variables can be configured.

## CSS Custom Properties

A **CSS custom property** starts with `--` and lives in the **cascade**. `--primary-color: #1746a2;` is emitted into CSS. `var(--primary-color)` is resolved **at runtime** on the element, after inheritance.

```scss
$primary-color: #1746a2;
--primary-color: #1746a2;
```

These are **not interchangeable**. Sass variables are compiled away, have one value at a time, and are imperative (a later assignment does not rewrite earlier uses). CSS variables remain in the output, can differ per element, and are declarative (changing the property on an ancestor affects uses). Official Sass documentation states these differences explicitly.

Runtime theming (a dark wrapper, a user preference) needs custom properties. Sass variables cannot change after the sheet is built. Sass **can** seed custom properties:

```scss
:root {
  --primary-color: #{$primary-color};
}
```

Interpolation (`#{}`) writes the compile-time value into the CSS text.

## Inheritance and the cascade

Custom properties inherit unless overridden. Sass variables do not participate in the cascade at all. After compilation, `color: #1746a2` is an ordinary declaration. Descendants inherit `color` if they do not set it, as in the Global CSS lesson.

## Airline tokens

```scss
$brand-primary: #1746a2;
$space-md: 1rem;
$font-size-title: 1.25rem;
$fare-business: #1746a2;
```

Flight cards can use `$space-md` for padding. Fare labels can use category colors. Those names never reach the browser.

## Selector nesting

**Nesting** writes a selector inside another. Sass concatenates them. Nesting is **not exclusive to Sass**: modern CSS supports native nesting. Sass nesting is a compile-time rewrite; native CSS nesting is a browser feature. Prefer one style per file and keep depth shallow.

```scss
.flight-card {
  padding: 1rem;

  .title {
    font-weight: 600;
  }
}
```

Illustrative CSS:

```css
.flight-card {
  padding: 1rem;
}

.flight-card .title {
  font-weight: 600;
}
```

The nested `.title` became `.flight-card .title`, which is **more specific** (`0-2-0`) than `.title` alone (`0-1-0`). Nesting is therefore a specificity decision, not only a formatting convenience.

## The parent selector `&`

`&` means “the parent selector.” It is required for suffixes that must attach to the same element.

```scss
.flight-card {
  &:hover {
    border-color: #1746a2;
  }

  &.is-sold-out {
    opacity: 0.6;
  }

  &:focus-visible {
    outline: 0.1875rem solid #1746a2;
  }

  &::before {
    content: "";
  }
}
```

Illustrative CSS: `.flight-card:hover`, `.flight-card.is-sold-out`, `.flight-card:focus-visible`, `.flight-card::before`. Without `&`, `:hover` would compile as a descendant (`.flight-card :hover`), which is a different match.

Booking status modifiers (`&.is-held`, `&.is-confirmed`) follow the same pattern.

## Nested media queries

A media query may nest inside a rule. Sass lifts it:

```scss
.flight-card {
  display: flex;
  flex-direction: column;

  @media (min-width: 48rem) {
    flex-direction: row;
  }
}
```

Illustrative CSS keeps `.flight-card { display: flex; flex-direction: column; }` and adds `@media (min-width: 48rem) { .flight-card { flex-direction: row; } }`.

## Excessive nesting

Three or four levels (`.page .results .flight-card .title span`) produce brittle, highly specific selectors that are hard to override and hard to read. Nesting should mirror **one component**, not the entire DOM. Prefer a single class plus `&` modifiers over descendant chains.

## Interpolation

`#{}` inserts a Sass value into selectors or strings: `.fare-#{$name}`. Use it sparingly. Maps plus functions are usually clearer than generated selector names.
