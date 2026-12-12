# Styled Components

Styled Components is a runtime CSS-in-JS library for React. It lets a component declare styled elements with tagged template literals, then generates class names and CSS rules from those declarations. This chapter explains the library from its underlying concepts and uses Styled Components **v6.4.x** as the reference baseline for the practical examples.

The examples are educational references. They are not installed, compiled, or executed by this collection.

## What Styled Components is

Styled Components creates React components whose visual rules are attached to the component definition. A styled button is still a button. It receives props, renders DOM, and participates in composition. The library adds generated classes and the CSS those classes need.

The library solves three practical problems at once:

- It colocates style rules with the component that owns them.
- It generates class names so component styles do not need globally unique authored names.
- It allows style rules to read props and theme values while still emitting CSS, including selectors and media queries that inline styles cannot express.

It works by evaluating the tagged template when the styled component renders, hashing the resulting CSS, and applying the corresponding class. In the browser, it inserts the generated rules. During server rendering, those rules must be collected so the HTML can include them.

## Tagged template literals

A tagged template literal is a function call written with backticks. The tag receives the static string pieces and the interpolated values.

```tsx
const RouteLabel = styled.span`
  font-weight: 600;
  letter-spacing: 0.02em;
`;
```

Here `styled.span` is the tag. The library reads the CSS text, watches for interpolations, and returns a React component. Interpolations can be values or functions. A function receives the styled component's props, including `theme` when a theme is available.

Tagged templates are why Styled Components can look like CSS while still accepting JavaScript. They are also why interpolations must be designed carefully: each distinct evaluated result can become additional CSS.

## The styled API

`styled` is the primary factory. `styled.button` creates a styled native button. `styled(ExistingComponent)` creates a styled version of a React component that accepts `className` and passes it to the DOM node that should receive the generated class.

The returned component accepts the usual props of the underlying element, plus any styling props declared in the generic type parameter.

## Styled HTML elements

Styled HTML elements are the common case for presentational markup:

```tsx
const FlightCardRoot = styled.article`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;
```

The rendered output is an `article` with a generated class. Semantic HTML remains the author's responsibility. The library does not choose the element. Using `article`, `button`, `dl`, and headings correctly is part of accessible component design.

## Styled React components

A custom component can be styled when it forwards `className` to a DOM element or to another styled component.

```tsx
interface PriceTextProps {
  className?: string;
  amountLabel: string;
}

function PriceText({ className, amountLabel }: PriceTextProps) {
  return <span className={className}>{amountLabel}</span>;
}

const EmphasizedPrice = styled(PriceText)`
  font-size: 1.25rem;
  font-weight: 700;
`;
```

If the wrapped component does not place `className` on the intended node, the generated class has nowhere correct to apply. Styling a custom component is therefore a contract: the component must accept and forward the class.

## Generated class names

Styled Components generates class names for the component and for the evaluated CSS. Application code should not depend on the exact generated string. Tests and selectors should use roles, text, or explicit stable attributes when a hook is required.

Stable generation matters for server rendering. The class emitted in HTML must match the class produced during hydration. The Next.js compiler option for Styled Components helps assign consistent component identifiers.

## Component encapsulation

Each styled component owns its generated class. Selectors written inside the template are scoped to that component unless they deliberately target something else. Nesting and `&` refer to the generated class.

Encapsulation reduces accidental collisions. It does not isolate inherited properties, and it does not prevent a parent from passing `className` or `style`. Global styles created with `createGlobalStyle` are intentionally not encapsulated.

## CSS interpolation

Interpolation inserts values into the CSS template.

```tsx
const StatusText = styled.p<{ $isAvailable: boolean }>`
  color: ${({ $isAvailable }) => ($isAvailable ? "#0f6b3c" : "#8a1c1c")};
`;
```

A boolean or a small union produces a bounded set of results. Interpolating an arbitrary string from user input or a continuously changing number can produce many results. Prefer variants and custom properties when the value space is large.

## Typed component props

Styled Components v6 includes TypeScript definitions. The styling props are declared in the generic parameter:

```tsx
interface FareBadgeStyleProps {
  $variant: "economy" | "premiumEconomy" | "business" | "firstClass";
}

const FareBadgeRoot = styled.span<FareBadgeStyleProps>`
  background: ${({ $variant }) => ($variant === "business" ? "#1d3557" : "#e8eef6")};
`;
```

Explicit types keep fare categories, availability flags, and button variants from drifting into untyped strings. The outdated `@types/styled-components` package should not be installed for v6, because the library ships its own types.

## Conditional styles

Conditional styles choose declarations from props.

```tsx
const AvailabilityPill = styled.span<{ $isAvailable: boolean }>`
  border-color: ${({ $isAvailable }) => ($isAvailable ? "#0f6b3c" : "#8a1c1c")};
  color: ${({ $isAvailable }) => ($isAvailable ? "#0f6b3c" : "#8a1c1c")};
`;
```

Conditions are appropriate for a small number of visual states. A long chain of unrelated conditions usually means the component needs named variants or a clearer prop model.

## Transient props

Transient props are styling props whose names begin with `$`, such as `$isAvailable`, `$variant`, and `$isSelected`.

Styled Components uses those props while evaluating styles. By default, props that begin with `$` are not forwarded to the underlying DOM element. That prevents React from warning about unknown DOM attributes and prevents styling-only values from appearing in HTML.

Without the transient prefix, a custom prop such as `isAvailable` can be forwarded to a DOM node. In v6, that forwarding is a common source of React warnings. Transient props are the intended way to pass styling-only values to styled DOM elements.

Transient props do not replace public component props. A wrapper component can accept `isAvailable` as part of its public API and pass `$isAvailable` to the styled element. The public name stays readable. The styled element receives the styling-only form.

## The css helper

The `css` helper creates a reusable CSS fragment from a tagged template. Fragments can be interpolated into styled components.

```tsx
const focusRing = css`
  &:focus-visible {
    outline: 2px solid #1d4ed8;
    outline-offset: 2px;
  }
`;
```

Use `css` for shared visual behavior, such as a focus treatment used by several controls. Do not use it to hide a large unstructured stylesheet inside JavaScript.

## Component composition

Composition builds a component from smaller styled pieces. A flight card can contain a route row, a time group, and a price. Each piece owns its layout. The parent owns the arrangement.

Composition keeps responsibilities visible. A `FareBadge` can be rendered inside a `FlightCard` without the card reimplementing fare colors.

## Extending styles

A styled component can be extended by passing it to `styled()`:

```tsx
const SecondaryBookingButton = styled(BookingButtonRoot)`
  background: transparent;
`;
```

Extension reuses the base rules and adds or overrides declarations. It is useful when two controls share structure and differ in emphasis. Prefer extension or variants over copying the entire template.

## The as prop

The `as` prop changes the rendered element or component while keeping the styles.

```tsx
<RouteLabel as="h2">MAD to JFK</RouteLabel>
```

Use `as` when the visual treatment stays the same and the semantic element must change. Do not use it to turn a button into a non-interactive element that still looks clickable. Semantics and keyboard behavior must follow the rendered element.

## Pseudo-classes

Styled Components can emit pseudo-classes because the result is CSS, not an inline style object.

```tsx
const SelectableFare = styled.button<{ $isSelected: boolean }>`
  border-color: ${({ $isSelected }) => ($isSelected ? "#1d4ed8" : "#c5ced9")};

  &:hover {
    border-color: #1d4ed8;
  }

  &:focus-visible {
    outline: 2px solid #1d4ed8;
    outline-offset: 2px;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
`;
```

Hover styles must not be the only way to reveal essential information. Focus styles must remain visible for keyboard users.

## Pseudo-elements

Pseudo-elements such as `::before` and `::after` can add decorative marks. They should not carry the only copy of essential text, because generated content is not a reliable substitute for accessible labels.

## Media queries

Media queries belong in the styled template when layout changes with viewport size.

```tsx
const FlightCardRoot = styled.article`
  display: flex;
  flex-direction: column;

  @media (min-width: 48rem) {
    flex-direction: row;
    align-items: center;
  }
`;
```

The mobile layout should remain complete. The wider layout can rearrange the same information.

## Keyframes

`keyframes` creates a reusable animation definition.

```tsx
const pulse = keyframes`
  from { opacity: 0.55; }
  to { opacity: 1; }
`;
```

Animation should respect reduced motion. A loading indicator can change its accessible text without requiring motion to communicate the state.

## Global styling concepts

`createGlobalStyle` injects global CSS. It is appropriate for document foundations that truly belong to the whole page, such as a reset or base font. It is a poor place for component appearance, because global rules escape the component boundary and can surprise other features.

Global styles should be few, owned by the application shell, and coordinated with any existing global CSS.

## Module-scope declarations

Styled component declarations should normally be created at module scope, outside React render functions.

```tsx
const CardTitle = styled.h2`
  margin: 0;
  font-size: 1.125rem;
`;

export function FlightTitle({ title }: { title: string }) {
  return <CardTitle>{title}</CardTitle>;
}
```

A declaration at module scope creates one component identity for the lifetime of the module. React can reconcile it across renders. The library can associate styles with that stable component.

## Why render-time declarations are harmful

If a styled component is declared inside a render function, every render creates a new component type.

```tsx
export function UnstableFlightTitle({ title }: { title: string }) {
  // A new component identity is created on every render.
  const CardTitle = styled.h2`
    margin: 0;
  `;

  return <CardTitle>{title}</CardTitle>;
}
```

React treats a new component type as a different component. The previous instance unmounts and a new one mounts. Local DOM state, focus, and input state can be lost. The library may also generate styles again for the new identity.

The fix is structural: declare the styled component once, at module scope, and pass changing values as props.

## Practical examples

### FlightCard

`examples/styled-components/FlightCard.tsx` presents one flight result: airline, flight number, origin, destination, departure time, arrival time, duration, price, and availability.

The styled elements are declared at module scope. The public component accepts ordinary props such as `isAvailable` and `isSelected`. It passes `$isAvailable` and `$isSelected` to styled elements so those styling values stay out of the DOM.

Availability changes border and status color. Selection changes the card emphasis. The status text still states the availability in words. The layout stacks on small screens and becomes a row from the medium breakpoint upward.

This example deliberately uses the Client Component SSR integration path and includes `"use client"`. The reason is educational: the card is written as a Client Component whose styles would be collected by the traditional registry during server rendering. That choice does not mean Styled Components universally requires a client boundary. From v6.3 onward, styled components can also render in Server Components without `"use client"` solely because of the library.

Business logic stays outside the card. The component does not search flights, reserve seats, or calculate fares. It receives already prepared display values and presents them.

### FareBadge

`examples/styled-components/FareBadge.tsx` is a reusable fare label for Economy, Premium Economy, Business, and First Class.

The fare category is an explicit union type. A static mapping associates each category with background, foreground, and border colors. The styled element reads `$variant` and looks up that mapping. The number of visual results stays equal to the number of categories.

The badge renders the category name as text. Color distinguishes categories visually, and the label remains available to assistive technology and to users who do not rely on color.

### BookingButton

`examples/styled-components/BookingButton.tsx` is a reusable action for booking flows. It supports primary and secondary variants, a disabled state, a loading state, and keyboard focus styles.

The component renders a semantic `button`. Native button props are typed with `ComponentPropsWithoutRef<"button">`. The default `type` is `"button"`, which prevents accidental form submission when the control sits inside a form. A caller can still pass `type="submit"` when submission is intended.

While loading, the button is disabled, exposes `aria-busy`, and changes its visible label to a loading message. Disabled styling reduces emphasis, and the native disabled state prevents activation. The button does not perform booking operations.

## Component styling and business logic

Styling decides how a known state looks. Business logic decides what the state means and what happens when the traveler acts.

A fare badge may know that Business uses a darker surface. It should not decide whether the traveler is allowed to buy that fare. A booking button may look disabled while a request is pending. It should not send the payment request itself.

Keeping those responsibilities separate makes the styled component reusable in search, fare selection, and checkout without carrying feature-specific behavior.

## Version-specific differences

The practical examples target Styled Components v6.4.x. Version behavior matters because App Router integration changed across the v6 line.

- **v6.0 through v6.2** use the traditional Client Component and style registry approach in the Next.js App Router. Styled usage in that model is tied to client rendering, and the registry collects styles during SSR.
- **v6.3** introduces native React Server Component support. Styled component modules do not need `"use client"` merely because they use Styled Components.
- React context-based theming has limitations in Server Components. `ThemeProvider` relies on context, and Server Components cannot consume context. In RSC environments, `ThemeProvider` does not distribute theme values the way it does in Client Components.
- **v6.4** adds Server Component style injection details, `StyleSheetManager` support in Server Components, and `stylisPluginRSC` for child-index selectors. It also adds `createTheme()` for CSS variable theming.
- Later versions may change registry, theming, and server style behavior. Current documentation describes later v6 releases and v7 prereleases with different server style routing. Those APIs are not mixed into the v6.4.x examples.

Do not assume that every feature in the latest documentation exists in the selected reference version. Use the APIs that belong to the baseline being studied.

## Advantages and limitations

Styled Components gives component authors CSS expressiveness, typed props, variants, and theme access in a runtime model. It fits interactive client surfaces and design-system components that already live in client boundaries.

The limitations are the runtime model itself, the need for server style collection when Client Components render on the server, and the context limitation of `ThemeProvider` in Server Components. Render-time declarations and unbounded interpolations can also create avoidable work.

## Architectural implications

Use Styled Components where runtime theming and prop-driven CSS are worth the integration cost. Declare styled components at module scope. Prefer transient props for styling-only values. Keep variants discrete. Keep business logic outside styled presentation.

The next chapter explains dynamic styles and theming, including how tokens should flow through an airline design system.
