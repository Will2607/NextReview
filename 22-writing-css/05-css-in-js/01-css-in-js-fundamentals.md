# CSS-in-JS fundamentals

CSS-in-JS is easiest to understand as a response to component architecture. React applications are organized around components that own markup, behavior, and often visual state. Traditional stylesheets were designed around documents and shared class names. That mismatch is the starting point for this chapter.

## What CSS-in-JS is

CSS-in-JS is an approach in which styles are defined in JavaScript or TypeScript and then converted into CSS rules, class names, or inline style declarations that the browser applies to rendered elements.

The conversion can happen at different times:

- A React inline style is applied directly to an element through the `style` prop.
- A runtime library evaluates style definitions while the component tree renders, then generates CSS and class names.
- A build-time tool evaluates style definitions during compilation, extracts CSS files, and leaves class name references for the component to use.

Those mechanisms share a goal: keep styling close to the component model and make visual decisions expressible with the same language that already describes props, state, and composition. They do not share one implementation.

CSS-in-JS is therefore an architectural approach. Styled Components, Emotion, Styled JSX, Vanilla Extract, Panda CSS, and StyleX are different realizations of that approach. Studying one library without understanding the category makes later integration and performance decisions harder.

## Why CSS-in-JS emerged

Component frameworks made UI reuse normal. A flight card, a fare badge, and a booking button are composed many times, often with different states. Styling those components with document-oriented CSS required extra conventions to keep names unique, to keep related rules together, and to express state that already existed as component props.

CSS-in-JS emerged because teams wanted:

- Encapsulation that follows the component boundary.
- Colocation of markup and the styles that belong to that markup.
- Dynamic styling driven by props, state, or theme values.
- A styling model that fits component-driven design systems.

The approach became especially visible in React ecosystems because JSX already colocates structure with component logic. Placing styles in the same module made the component easier to move, delete, and reason about as a unit.

That convenience has costs. Runtime libraries add JavaScript work. Some integrations need special server rendering support. Build-time tools need compiler integration. Those costs are why CSS-in-JS should be evaluated as architecture, not adopted as a default.

## Historical challenges of CSS architecture

Before component-scoped styling became common, large stylesheets accumulated several recurring problems.

### Global namespace collisions

CSS class names are global by default. A rule named `.card` in a flight search stylesheet can affect a `.card` used by checkout if both stylesheets are loaded. As applications grew, teams invented naming conventions such as BEM to reduce accidental overlap. Those conventions work, but they are social contracts. A missed prefix or a reused generic name can still leak styles across features.

The problem is not that global CSS is unusable. The problem is that uniqueness is not enforced by the language. Component systems needed a stronger boundary.

### Component encapsulation

A reusable component is easier to maintain when its visual rules do not depend on unrelated selectors elsewhere in the application. Encapsulation means that a `FlightCard` can be rendered in search results, fare selection, and a booking summary without inheriting accidental rules from those pages, and without exporting selectors that other features start depending on.

Encapsulation is never absolute in CSS. Inheritance, custom properties, and intentional global foundations still cross component boundaries. The useful form of encapsulation is local ownership of the component's own class names and selectors.

### Style colocation

When markup lives in a component file and styles live in a distant stylesheet, changing one often requires searching for the other. Colocation keeps the style definition near the component that uses it. CSS Modules and Sass Modules already provide a form of colocation by pairing a component with a stylesheet. CSS-in-JS takes colocation further by expressing styles in the same language and often in the same module as the component.

Colocation improves locality. It does not automatically improve design. A colocated style can still hard-code colors, mix business rules into visual rules, or duplicate tokens that should be shared.

### Dynamic styling

Airline interfaces change appearance based on data:

- A flight may be available, limited, or sold out.
- A fare may be Economy, Premium Economy, Business, or First Class.
- A booking step may be incomplete, current, or complete.
- A payment summary may need emphasis when the total changes.

CSS can express many of these states with classes, data attributes, and custom properties. Component authors also wanted to compute those states in JavaScript and map them to styles without maintaining a parallel class-name protocol. CSS-in-JS made that mapping direct.

Dynamic styling is useful when the visual result depends on component input. It becomes expensive or fragile when every changing numeric value is turned into a new CSS rule.

### Component-driven design systems

A design system needs shared decisions: brand color, spacing, type scale, focus treatment, and semantic status colors. It also needs component APIs that consume those decisions consistently.

CSS-in-JS libraries often expose theme objects, typed tokens, or variant maps. Those features support design systems, but the design system itself is the set of tokens, components, and ownership rules. The library is only the delivery mechanism.

## JavaScript objects as style definitions

One CSS-in-JS style of authorship uses JavaScript objects. Property names are usually camelCase, matching the React `style` prop and many typed style APIs:

```ts
const availabilityStyle = {
  display: "inline-flex",
  alignItems: "center",
  color: "#0f6b3c",
  fontWeight: 600,
};
```

Object styles are easy to type, merge, and generate. Vanilla Extract uses object styles as the source of statically extracted CSS. React inline styles use objects as the value applied to an element. Some runtime libraries accept objects as well as strings.

The object is a style definition. It is not yet a stylesheet rule unless a library or the browser turns it into one.

## CSS template literals

Another style of authorship uses template literals that look like CSS:

```ts
const fareLabel = `
  display: inline-flex;
  padding: 0.25rem 0.5rem;
  border-radius: 999px;
`;
```

Styled Components uses **tagged** template literals. The tag is a function, such as `styled.article` or the `css` helper. The tag receives the static string parts and the interpolated values, then produces a component or a reusable CSS fragment.

Template literals feel close to CSS, including nesting, pseudo-classes, and media queries. Interpolations insert JavaScript values into that CSS text. That power is also the source of extra class generation when interpolations change often.

## Generated class names

Most complete CSS-in-JS libraries do not leave styles as anonymous inline declarations. They generate class names and attach those classes to elements.

A generated class name gives the library a stable hook for a set of declarations. Identical static rules can reuse one class. Different interpolated results may produce additional classes. The generated name is an implementation detail. Application code should consume the component or the exported class reference, not reconstruct the generated string.

Generated names are how runtime and build-time libraries provide encapsulation similar to CSS Modules. The difference is where the name is produced and whether the CSS already exists as a static asset.

## Style composition

Composition combines smaller style definitions into a larger one.

In a runtime library, composition can mean extending a styled component, interpolating a `css` fragment, or nesting selectors. In a build-time library, composition can mean passing an array of styles into `style` or `styleVariants`. In both cases, the goal is reuse without copying declarations.

Composition should follow visual responsibility. A fare badge can compose a shared pill shape with a category color. It should not compose unrelated booking logic into the style definition.

## Relationship between JavaScript and generated CSS

JavaScript is the authoring language. CSS is the language the browser applies, except for inline styles, which the browser applies as element style declarations.

The important relationship is the translation:

1. The author writes a style definition.
2. A library, compiler, or React itself interprets that definition.
3. The result becomes CSS rules plus class names, or inline declarations on the element.
4. The browser cascade, specificity, inheritance, and layout still decide the final appearance.

CSS-in-JS does not replace the cascade. Generated classes still participate in it. Inline styles still have the precedence of the `style` attribute. Theme values still become ordinary CSS values once they are emitted.

## Comparing styling models

### Traditional external stylesheets

An external stylesheet is authored as CSS, loaded as a CSS asset, and applied through selectors. The browser can cache it independently of JavaScript. Global CSS and ordinary Sass output belong to this model.

The strength is a clear separation and a mature cascade. The limitation is that scoping and component state mapping must be designed by the team.

### React inline styles

Inline styles attach declarations to one element through the `style` prop. They are part of React, not a CSS-in-JS library. They are useful for values that are only known at render time, such as a progress width. They cannot express pseudo-classes, media queries, or keyframes by themselves.

### CSS Modules

CSS Modules keep styles in CSS files and generate locally scoped class names. The component imports a mapping from authored names to generated names. This preserves CSS authorship while solving the global namespace problem for the module's own classes.

CSS Modules are a strong default when styles are mostly static and the team wants CSS files. They do not, by themselves, provide a theme object or prop interpolation.

### Runtime CSS-in-JS

Runtime CSS-in-JS evaluates styles while rendering. It can read props and theme values, generate classes, and inject rules. Styled Components and Emotion are common examples.

The strength is expressive component styling and theme access in JavaScript. The limitation is runtime work, possible client-side style insertion, and the need for careful server rendering support.

### Build-time CSS-in-JS

Build-time CSS-in-JS evaluates styles during compilation and emits CSS assets. Components import generated class names. Vanilla Extract, Panda CSS, and StyleX follow this general model, with different APIs and output strategies.

The strength is static CSS delivery and the ability to keep style definitions typed and colocated. The limitation is that style values must be statically extractable, so runtime data needs a different representation, usually class selection or CSS custom properties.

## React inline styles in detail

React inline styles are the smallest CSS-in-JS mechanism, and they are often confused with full libraries. They deserve a precise explanation because they solve a narrow problem well.

### The style prop

React DOM elements accept a `style` prop. Its value is an object of CSS declarations for that element. React applies those declarations to the element's inline style.

```tsx
<span style={{ fontWeight: 600 }}>Limited availability</span>
```

The double braces are ordinary JSX. The outer braces enter a JavaScript expression. The inner braces create the style object.

React documentation recommends using `style` only for dynamic styles whose values are not known ahead of time. Static presentation is usually better expressed with classes, because classes can be shared and can use the full CSS language.

### React.CSSProperties

TypeScript describes the style object with `React.CSSProperties`. That type lists known CSS properties in camelCase and accepts the value shapes React understands.

```tsx
const soldOutStyle: React.CSSProperties = {
  color: "#8a1c1c",
  textDecoration: "line-through",
};
```

Using `React.CSSProperties` catches misspelled properties and invalid value shapes earlier than an untyped object. It does not make inline styles capable of selectors or media queries.

### CamelCase property names

CSS writes `background-color` and `font-weight`. React inline styles write `backgroundColor` and `fontWeight`. The camelCase form matches JavaScript property access and avoids quoted hyphenated keys for ordinary properties.

Custom properties keep their CSS names because they are not translated the same way:

```tsx
const progressStyle: React.CSSProperties & { "--booking-progress": string } = {
  "--booking-progress": "40%",
};
```

### Numeric values and units

React accepts strings or numbers as style values. When a number is passed, React appends `px` unless the property is unitless.

```tsx
const meterStyle: React.CSSProperties = {
  width: 160, // React serializes this as 160px.
  opacity: 0.8, // opacity is unitless, so the number stays 0.8.
  fontWeight: 600, // font-weight is unitless.
  lineHeight: 1.4, // a unitless line-height remains a number.
};
```

A percentage, `rem`, or `em` value must be written as a string, because a bare number would become pixels.

### Dynamic values

Inline styles are most appropriate when the value comes from data:

```tsx
function progressWidth(completedSteps: number, totalSteps: number): string {
  const ratio = totalSteps === 0 ? 0 : completedSteps / totalSteps;
  const percent = Math.min(100, Math.max(0, ratio * 100));
  return `${percent}%`;
}
```

The component can then set `width` from that string. The visual result follows the data without creating a class for every percentage.

### Inline style precedence

An inline style is applied through the element's `style` attribute. In the cascade, those declarations normally override class and element rules for the same property, unless a competing declaration uses `!important` or a more specific cascade rule applies.

That precedence is useful for one-off dynamic values. It is awkward for a design system, because later stylesheet rules cannot easily refine an inline declaration. Prefer classes for reusable appearance, and reserve inline styles for values that must be computed per instance.

### Limitations involving pseudo-classes

The `style` prop describes the element's current declarations. It cannot express `:hover`, `:focus-visible`, `:disabled`, or `:nth-child()`. Those states need selectors, which live in stylesheets or in libraries that generate stylesheets.

A booking button therefore should not rely on inline styles for keyboard focus. Focus treatment belongs in CSS so that `:focus-visible` can change outline, color, or shadow when the user navigates by keyboard.

### Limitations involving media queries

Inline styles also cannot express `@media` or `@container` rules. Responsive layout belongs in CSS. A flight card that stacks on small screens and becomes a row on wide screens needs a stylesheet rule, a utility class, or a CSS-in-JS library that can emit media queries.

### CSS Custom Properties as a complementary mechanism

CSS custom properties bridge inline values and stylesheet rules. A component can set `--booking-progress` through the `style` prop, and a class can use `width: var(--booking-progress)`. The stylesheet still owns the rule, the pseudo-classes, and the media queries. The inline style only supplies the changing value.

This pattern is useful for progress indicators, seat-map highlights, and theme values that must cross rendering boundaries.

### Inline styles are not a complete CSS-in-JS library

Inline styles do not generate class names, encapsulate selectors, provide themes, extract CSS, or collect server-rendered stylesheets. They are a React feature for element-level declarations. A complete CSS-in-JS library adds authoring, generation, composition, and usually some form of scoping.

`examples/fundamentals/InlineStyles.tsx` shows the appropriate scope: availability color, booking status color, and a progress value. It stays presentational and does not pretend to be a styling system.

## Professional examples

### Flight availability indicators

Availability is a discrete status. The component can map `available`, `limited`, and `soldOut` to colors. With inline styles, that mapping is an object lookup applied to one element. With a library, the same mapping can select a class or a variant.

The status text must remain visible. Color can reinforce the meaning, but the words "Available", "Limited", or "Sold out" carry the information for users who do not perceive the color difference.

### Booking status colors

Booking status uses semantic meaning rather than brand decoration. Success, warning, and danger colors should come from a shared semantic set once the application has a theme. Inline styles can demonstrate the mapping, but a design system should own the actual values.

### Dynamic progress indicators

Booking progress is a frequently changing value. A width such as `37%` should not generate a new class for every percentage. An inline width, or a custom property consumed by a class, represents the changing number while the rest of the indicator stays static.

### Fare category presentation

Fare categories are discrete. Economy, Premium Economy, Business, and First Class can each have a predefined appearance. That is a variant problem, not a continuous interpolation problem. A static mapping keeps the number of generated rules bounded.

## Relationship to Global CSS, CSS Modules, Tailwind CSS, and Sass

Global CSS remains the right tool for document foundations: resets, base typography, and custom properties that many components read.

CSS Modules remain a strong component styling model when the team wants CSS files, local names, and no styling runtime.

Tailwind CSS remains effective when the design system is expressed as utilities and the team wants styling decisions visible in markup.

Sass remains useful when stylesheet authoring benefits from compile-time structure, and Sass Modules combine that with local scoping.

CSS-in-JS is another option in that set. It is attractive when component props, TypeScript tokens, and style definitions should live in the same module system. It is less attractive when the styles are static, the rendering model favors Server Components, and native CSS already expresses the design clearly.

The previous lessons still apply. Generated CSS participates in the cascade. Tokens still need governance. Accessibility still depends on contrast, focus, and meaning that does not rely on color alone. Choosing CSS-in-JS changes the authoring and delivery model. It does not remove those responsibilities.

## Advantages and limitations

CSS-in-JS can improve colocation, encapsulation, typed styling APIs, and prop-driven presentation. Those advantages are real for component libraries and for interfaces whose appearance is tightly bound to component state.

The limitations depend on the mechanism. Inline styles cannot express the full CSS language. Runtime libraries add evaluation and insertion work, and they need a server rendering story. Build-time libraries need static extraction and bundler integration. All of them add a dependency and a migration cost if the team later changes approach.

## Architectural implications

A styling architecture should decide ownership before it decides syntax. Foundations can stay in global CSS. Component structure can use Modules, utilities, or CSS-in-JS. Dynamic values should be represented in a way that does not multiply rules. Theme values should flow from tokens, not from scattered literals.

The next chapter separates runtime evaluation from build-time extraction, because that distinction determines how CSS-in-JS behaves during rendering.
