# Partials and the Module System

## Why large stylesheets fail

A single airline stylesheet that mixes reset, tokens, flight cards, checkout, and payment becomes unreadable. Changes collide. Teams cannot tell which rules belong to which feature. **Separation of responsibilities** puts tokens in one place, primitives in another, global foundations in a third, and component rules next to components.

## Partials

A **partial** is a Sass file meant to be loaded by another file, not compiled as a standalone entry. Convention: prefix the filename with an underscore (`_tokens.scss`). The underscore tells Sass (and humans) that the file is a fragment. Load paths omit the underscore and the extension: `@use "tokens"` can resolve `_tokens.scss`. A directory `@use "design-system"` resolves `_index.scss` inside that folder.

## Module resolution

Sass **modules** are stylesheets loaded with `@use` or `@forward`. This is **not** the same as **CSS Modules**. Sass modules organize **compile-time** dependencies between stylesheet files. CSS Modules **rename class names** so they are locally unique after the application bundler processes them. A `.module.scss` file can `@use` Sass modules **and** still be a CSS Module.

## `@use`

`@use "tokens" as tokens;` loads the module and exposes members as `tokens.$brand-primary`. The default namespace is the last URL segment. `@use "tokens" as *;` dumps members into the current namespace; avoid that in shared code because it recreates global-name collisions.

`@use` rules must appear before other rules except `@forward` (variables used for configuration may precede `@use`). Members are private to the loading file unless forwarded.

**`@use` loads a module once per Sass compilation.** CSS emitted by that module is included once **in that compilation’s output**. Next.js may compile `FlightCard.module.scss` and `BookingSummary.module.scss` as **separate** entries. Each compilation can emit CSS from a used module that contains rules. That is why `_tokens.scss` in this collection **emits no CSS**: using it from many entries does not duplicate selectors. Mixins still copy their declarations into each including selector.

## `@forward`

`@forward "tokens";` loads `tokens` and **re-exports** its public members to whoever `@use`s the forwarding file. Consumers of `_index.scss` see `$brand-primary` as if it were defined there.

**`@forward` does not make forwarded members available inside the forwarding stylesheet.** If `_index.scss` needed to call a mixin, it would also `@use` that module. Official Sass documentation states this explicitly. Write `@forward` **before** `@use` of the same module when both exist, so downstream `with (...)` configuration applies first.

`@forward "list" as list-*;` prefixes names. `@forward "list" hide $secret;` or `show` limits the public API.

Members whose names start with `-` or `_` are **private** to their module and are not forwarded as public API.

## Configuration with `with` and `!default`

```scss
@use "tokens" with (
  $brand-primary: #123a86,
);
```

Only top-level `!default` variables can be configured. `@forward ... with (... !default)` can change defaults for downstream users while still allowing them to override.

## Index partials

`_index.scss` is the public façade:

```scss
@forward "tokens";
@forward "functions";
@forward "mixins";
```

Consumers write `@use "../design-system" as ds;` and then `ds.$space-md`, `ds.space("md")`, `@include ds.card-surface`.

## Built-in modules

`sass:map`, `sass:math`, `sass:color`, and siblings load like user modules. They are part of Dart Sass.

## Design-system files

| File | Responsibility |
| --- | --- |
| `_tokens.scss` | Named values and maps. No selectors. |
| `_functions.scss` | Lookups that return values and error on bad keys. |
| `_mixins.scss` | Emit shared declarations (focus, card, breakpoints). |
| `_index.scss` | `@forward` the public API. |

```text
Design-system module dependencies

globals.scss ----@use----\
                          \
FlightCard.module.scss ----@use----> design-system/_index.scss
                          /              |
BookingSummary.module.scss --@use---/     +-- @forward tokens
                                         +-- @forward functions
                                         +-- @forward mixins
                                                |
                                                +-- @use tokens
                                                +-- @use functions (mixins)
                                         functions --@use--> tokens
```

Read the diagram left to right. Component and global entries load the **index**, not every partial. The index **forwards** three modules. Mixins load tokens and functions. Functions load tokens. Tokens load nothing. There is no cycle.

## Circular dependencies

If A `@use`s B and B `@use`s A, compilation fails or becomes order-dependent. Keep the graph a DAG: tokens at the bottom, functions above them, mixins above those, index at the top, entries as leaves.

## Deprecated Sass `@import`

Sass `@import` loaded files into one global namespace, re-evaluated files on every import, and hid origins of members. It is **deprecated as of Dart Sass 1.80.0**. Warnings appear now. Removal is expected no sooner than Dart Sass **3.0.0**, and not sooner than two years after 1.80.0, per official breaking-change notes. Eventually Sass `@import` is expected to be treated as plain CSS `@import`.

**Native CSS `@import`** is a different feature: it remains in CSS and can load other CSS files at runtime or as the bundler inlines them. Do not confuse the two.

New examples in this collection use **`@use` and `@forward` only**. They do not use legacy Sass `@import`.
