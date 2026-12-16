# Typography and design systems

Typography in a product is a set of roles, not a pile of font sizes. A booking application, an administration dashboard, and a payment screen should be able to share those roles even when a campaign adds a different display face. Defining `font-size: 15px` inside each component makes that sharing accidental.

This chapter connects font assets to tokens and tokens to components. It uses one design system consumed by a customer booking application, an administration dashboard, and a financial transaction interface.

## Roles

A **body** role is continuous reading and ordinary interface copy. A **heading** role establishes hierarchy and is usually larger and heavier, without becoming a decorative script. A **label** role names a control. It must remain readable at the size of the control. A **caption** role is secondary metadata, such as a time zone or a helper sentence. It is not an excuse for a weight so thin that the text fails contrast. A **technical** role is for identifiers, codes, and configuration keys, where character alignment and distinguishable shapes matter. A **numeric** role is for amounts, times, and quantities that should line up as their values change. A **display** role is short promotional text. It should not carry a booking reference or a dosage.

Enterprise interfaces should not invent a new size for each of these inside every component. The role is the contract. The component applies the role.

## Token layers

**Primitive tokens** are raw decisions: a family stack, a size, a weight, a line height. **Semantic tokens** name the purpose: body, heading, numeric. **Component tokens** adjust a role for one component when the role is not enough, and they should be rare. Most payment rows should use the numeric role rather than a private payment font size.

```text
Font assets
    |
    v
Font definitions
    |
    v
CSS Custom Properties
    |
    v
Semantic typography tokens
    |
    v
Component styles
    |
    v
Application interfaces
```

1. **Font assets** are the files or the Google font instance. They are inputs, not component styles.
2. **Font definitions** are the `next/font` calls, ideally one module, producing `className` and optional variables.
3. **CSS custom properties** publish those families under names such as `--font-application-sans`.
4. **Semantic tokens** map roles onto families, sizes, and line heights, with system fallbacks when the generated variable is absent.
5. **Component styles** use the roles. A payment total uses the numeric role. It does not set a new family.
6. **Application interfaces** compose the components. The booking site and the admin dashboard can share the stylesheet and still change a brand token at a parent.

This is the same layering used in the Writing CSS lessons. Global CSS can define the tokens. CSS Modules can read them. Tailwind utilities can point at them. Sass can organize the files that contain them. CSS-in-JS can read the same custom properties. The font module does not replace those systems. It feeds them.

## Custom properties

A generated Next.js variable and a semantic token should stay distinct:

```css
.nr-type {
  --nr-font-sans: var(--font-application-sans, ui-sans-serif, system-ui, sans-serif);
  --nr-font-mono: var(--font-application-mono, ui-monospace, monospace);
  font-family: var(--nr-font-sans);
}
```

`--font-application-sans` is the generated font variable, present only when the font module's `variable` class is applied on an ancestor. `--nr-font-sans` is the semantic token. The final `font-family` declaration consumes the token. The fallback list inside `var()` is used when the generated variable is not defined, so the stylesheet still works in a document that has not loaded `next/font`.

That is not a circular reference. A circular reference would be `--nr-font-sans: var(--nr-font-sans)` or two tokens that read each other. A semantic token may read a generated variable. The generated variable must not read the semantic token back.

Custom properties inherit. A booking layout can set a brand family on a section, and the dashboard can keep the default. Children see the nearest value. Applying `font.variable` on a node defines the generated property for that node and its descendants. It still does not choose `font-family` until a rule uses the property.

Separate tokens for primary sans, secondary or display treatment, monospace, and numeric presentation keep those choices visible. Numeric presentation often keeps the primary family and adds `font-variant-numeric: tabular-nums`. It does not have to switch to the monospace token.

## Multiple families

More than one family is justified when the roles differ. Primary interface text wants a text face. Marketing headings may want a display face, scoped to the campaign route so checkout does not download it. Technical identifiers and code fragments want a monospace face. Financial data usually wants tabular figures in the text face. Specialized editorial content, such as a long travel article, may want a text serif that the booking form does not use.

A monospace face is not automatically the right way to present numbers. Monospace aligns every character, including currency symbols and letters, and it changes the voice of the whole line. **Tabular digits** are equal-width digits inside a proportional font, when that font supports the OpenType tabular-nums feature. **Proportional digits** use widths that suit reading, so "1" is often narrower than "8". Changing values then shift horizontally. Tabular digits keep columns of amounts, flight times, and inventory counts aligned.

```css
.nr-type__numeric {
  font-variant-numeric: tabular-nums;
}
```

Support depends on the selected font. A family without tabular figures will ignore the request and keep its default numerals. `font-variant-numeric` is the high-level property. It is preferable to a raw `font-feature-settings` value when the feature is the standard tabular-nums feature.

The multiple-font example in this collection is an alternative pattern, not a requirement to load it beside the single-font example. One application should define each family once.

## Responsive type

`rem` is relative to the root font size, so browser text settings and zoom can scale it. `em` is relative to the element's parent or own font size, which is useful for local spacing and easy to nest accidentally. CSS pixels are a layout unit. A root size set only in `px` can fight user font scaling, depending on the browser. Prefer `rem` for type.

Fluid type with `clamp()` sets a minimum, a preferred slope, and a maximum:

```css
font-size: clamp(1.75rem, 1.4rem + 1vw, 2.25rem);
```

The heading can grow with the viewport and still stop at a maximum. The minimum stays in `rem`, so it participates in root scaling. Fluid type must not prevent zoom or text resize. WCAG resize-text requires that text can be resized up to 200 percent without losing content or functionality. Disabling zoom, clipping scaled text, and locking type to a viewport unit in a way that blocks scaling are failures of that goal. Unitless line height keeps the multiplier attached to whatever the computed size becomes.

## Tailwind CSS

The Next.js font API documents Tailwind integration through the generated variables. The examples belong in documentation. This collection does not edit a Tailwind configuration.

For Tailwind CSS v3, `theme.extend.fontFamily` can point utilities at the variable:

```js
theme: {
  extend: {
    fontFamily: {
      sans: ["var(--font-application-sans)"],
      mono: ["var(--font-application-mono)"],
    },
  },
}
```

The utilities `font-sans` and `font-mono` then use those stacks. The variable class still has to be on an ancestor, or the custom property is empty.

For Tailwind CSS v4, the documented form is CSS-first:

```css
@import "tailwindcss";

@theme inline {
  --font-sans: var(--font-application-sans);
  --font-mono: var(--font-application-mono);
}
```

`@theme inline` maps the utility to the generated variable rather than copying a value once at build time and losing the runtime custom property. The exact project setup can include additional Tailwind imports. The mapping itself is the part the font API demonstrates.

## Sass, CSS Modules, and CSS-in-JS

Sass variables exist while Sass compiles. CSS custom properties exist in the browser. A Sass variable cannot call `var(--font-application-sans)` and receive the family name as a Sass string. Sass can emit CSS that contains that `var()` expression. The browser resolves it later. CSS Modules can do the same in a class. A CSS-in-JS library can set `fontFamily: "var(--nr-font-sans)"` if it supports custom properties, which the completed CSS-in-JS lesson already treats as ordinary CSS values. No new styling library is required.

The shared system lets the booking application, the administration dashboard, and the transaction interface use the same roles. A brand can replace the generated sans variable at the top of one product. The payment total still uses the numeric role, the record identifier still uses the technical role, and none of the three products needs a private scale of pixel sizes.

## Advantages and limitations

Tokens make font changes reviewable. The limitation is discipline. A token file that no component uses does not create consistency, and a token that points at a font without the required glyphs does not translate the product.

## Architectural implications

Ship roles and fallbacks from the design system. Let `next/font` supply optional upgrades through custom properties. Keep campaign and monospace faces out of the root preload set unless the first view of every route needs them.
