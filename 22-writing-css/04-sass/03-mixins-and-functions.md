# Mixins and Functions

## Reusable styling logic

Copying a focus ring into every button drifts. Sass offers two reuse tools with different jobs. A **mixin** **emits** declarations or nested rules into the place it is included. A **function** **computes and returns** a value that a declaration can use.

## Mixins

Define with `@mixin`, apply with `@include`.

```scss
@mixin focus-visible($color: #1746a2) {
  &:focus-visible {
    outline: 0.1875rem solid $color;
    outline-offset: 0.125rem;
  }
}

.book-button {
  @include focus-visible;
}
```

Parameters customize each inclusion. Defaults apply when the caller omits an argument. Keyword arguments (`$color: #1746a2`) make calls readable.

**`@content`** lets the caller pass a block. A breakpoint mixin can wrap that block in `@media`:

```scss
@mixin from-md {
  @media (min-width: 48rem) {
    @content;
  }
}

.flight-card {
  flex-direction: column;

  @include from-md {
    flex-direction: row;
  }
}
```

Shared button styling, card surfaces, and hover states belong in mixins when the **same declarations** must appear in several selectors. Each `@include` **copies** those declarations into the output. Including a large mixin twenty times can grow the stylesheet. A **shared CSS class** (`.card-surface`) emits the rules **once** and reuses them via `className`. Prefer a class when the abstraction is a visual primitive, not a parameterized generator.

## Functions

Define with `@function`, return with `@return`. Call with function syntax: `padding: space("md");`.

```scss
@use "sass:map";

$spacing-scale: (
  "md": 1rem,
  "lg": 1.5rem,
);

@function space($name) {
  @if not map.has-key($spacing-scale, $name) {
    @error "Unknown spacing token.";
  }
  @return map.get($spacing-scale, $name);
}
```

Functions should compute values, not emit CSS. Side effects are discouraged.

## Maps, lists, conditionals, iteration

A **map** is a key/value collection (`"economy": #0f766e`). A **list** is an ordered sequence. `@if` chooses a branch at compile time. `@each` walks a list or map to emit rules when generation is truly needed. Prefer maps for fare categories over parallel variables.

## Built-in modules

Load built-ins with `@use`:

```scss
@use "sass:map";
@use "sass:math";
@use "sass:color";

gap: math.div(1rem, 2);
border-color: color.scale(#1746a2, $lightness: 20%);
color: map.get($fare-colors, "business");
```

Global aliases such as `map-get` or `lighten` exist for compatibility. New code should use **namespaced** members. Global built-in functions are deprecated alongside `@import` as of Dart Sass 1.80.0.

`math.div` is the modern division helper; `/` is also used for CSS slash-separated values, so `math.div` avoids ambiguity.

## Mixins versus functions

| Question | Mixin | Function |
| --- | --- | --- |
| What does it produce? | CSS declarations or rules. | A Sass value. |
| How is it invoked? | `@include name`. | `name()` inside a value. |
| Typical use | Focus rings, breakpoints, card chrome. | Token lookup, spacing math, color choice. |

## When not to use a Sass abstraction

If native CSS `clamp()`, `min()`, or `var()` already expresses the idea, use CSS. If a class can be shared, use a class. If the value must change at runtime, use a custom property. Sass functions are **language** functions evaluated by the Sass compiler. They are **not** the JavaScript callbacks that webpack can register through Next.js `sassOptions.functions`. Turbopack does not support those JavaScript callbacks. Ordinary `@function` declarations remain Sass compiler features.

## Professional uses

Breakpoints: a mixin with `@content` keeps media queries consistent. Focus: one mixin, visible `:focus-visible`. Buttons: shared padding and radius, variants as parameters. Spacing: `space("md")` errors on typos. Fares: `fare-color("business")` for category paint. Booking summaries: a mixin for the total row’s border and weight, not a global `.total` class that leaks.
