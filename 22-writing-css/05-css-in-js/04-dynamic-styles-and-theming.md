# Dynamic styles and theming

Dynamic styling means that appearance depends on data available while the interface is rendered or interacted with. Theming means that shared visual decisions are supplied as a coherent set of values, so components do not each invent their own colors, spacing, and type.

These topics belong together. A fare badge is dynamic because its category changes. It is themed because the colors for that category should come from the design system rather than from literals scattered through components.

## Dynamic styling

Dynamic styling solves the gap between static CSS and component state. A flight card cannot know at authoring time whether a particular result is selected. A payment summary cannot know the current theme until the application chooses one.

The mechanism depends on the styling model. Runtime libraries can interpolate props. Build-time libraries usually select among classes generated ahead of time. Inline styles and CSS custom properties can carry values that change continuously.

Dynamic styling is appropriate when the visual result must follow component input. It should still produce a predictable set of appearances.

## Prop-driven styles

Prop-driven styles read component props and map them to declarations.

```tsx
const CardRoot = styled.article<{ $isSelected: boolean }>`
  border-color: ${({ $isSelected }) => ($isSelected ? "#1d4ed8" : "#d5dde7")};
`;
```

The prop is the public or styling input. The style function translates that input into CSS. The translation should be local and visual. A prop named `isSelected` describes presentation state. It should not trigger a network request from inside the interpolation.

## Conditional interpolation

Conditional interpolation chooses one declaration set or value when a condition is true.

```tsx
const StatusText = styled.span<{ $isAvailable: boolean }>`
  color: ${({ $isAvailable }) => ($isAvailable ? "#0f6b3c" : "#8a1c1c")};
`;
```

Conditions work well for binary states such as available or unavailable, selected or idle, disabled or enabled. When more than two named appearances exist, a variant map is clearer than nested conditions.

## Discrete styling variants

A discrete variant is one member of a closed set. Fare categories are discrete: Economy, Premium Economy, Business, and First Class.

```ts
const fareVariantStyles = {
  economy: { background: "#eef3f8", color: "#1f2a37" },
  premiumEconomy: { background: "#e7f0ea", color: "#1d4a32" },
  business: { background: "#e8eef8", color: "#1d3557" },
  firstClass: { background: "#f6efe4", color: "#6a4b16" },
} as const;
```

The component selects one entry. The style system does not invent a new appearance for an unknown category, because the type does not allow one.

Discrete variants keep generated CSS bounded and make design review possible. A designer can inspect four fare treatments. A continuous interpolation of category names would not provide that boundary.

## Frequently changing style values

Some values change often and across a wide range: progress percentages, drag offsets, remaining-seat meters, and animated positions.

If each distinct value is interpolated into a CSS declaration, a runtime library may generate additional classes or rules. The visual system usually needs one rule whose input value changes.

Represent those values with an inline style or, preferably when the rest of the appearance is class-based, with a CSS custom property:

```tsx
<div style={{ "--booking-progress": `${progressPercent}%` } as React.CSSProperties} />
```

The class reads `var(--booking-progress)`. The changing number does not become part of the class identity.

## Design tokens

A design token is a named design decision. Tokens give the system a vocabulary: a brand blue, a spacing step, a radius, a font size.

Tokens solve inconsistency. Without them, each component copies a nearby hex value, and a brand update becomes a search across the codebase.

Tokens should be named for their role in the system and stored where components can share them. In Styled Components, that store is often a theme object. In Vanilla Extract, it is often a theme contract of CSS custom properties. In Sass, the previous lesson stored similar decisions as variables and maps.

## Primitive tokens, semantic tokens, and component tokens

These three layers answer different questions.

### Primitive token

A primitive token names a raw value in a palette or scale.

```text
blue-600
```

The primitive says what the value is. It does not say where the value should be used. `blue-600` might be a brand color, a focus ring, or a chart series. Components that depend directly on `blue-600` become coupled to the palette rather than to a purpose.

### Semantic token

A semantic token names a purpose.

```text
primary-action
```

The semantic token says what the value means in the interface. A primary action can remain "the main affirmative control" even if the brand later changes the underlying blue. Flight search, fare selection, and checkout can all ask for `primary-action` and stay consistent.

### Component token

A component token names a decision that belongs to one component.

```text
booking-button-background
```

The component token lets a design system adjust one control without redefining the semantic role for every consumer. The booking button background can reference `primary-action` by default and still have a dedicated override point.

## Why components should not couple directly to raw colors

If every component reads raw colors, the design system cannot change meaning without editing components. Dark theme support becomes a second set of raw values copied into each file. Status colors drift, and contrast is reviewed too late.

A component should ask for a semantic role: surface, text, border, danger, focus, or primary action. The theme maps that role to a concrete value for the active appearance. Component tokens sit between the semantic layer and a specific control when the control needs its own adjustment.

Raw values still exist. They belong in the token definition, where the palette is maintained.

## Theme objects

A theme object is a structured collection of tokens supplied to components. In Styled Components, the theme is an object passed to `ThemeProvider` and read from props inside interpolations.

```tsx
const SummaryRoot = styled.section`
  background: ${({ theme }) => theme.colors.surface.raised};
  color: ${({ theme }) => theme.colors.text.primary};
`;
```

The object shape is the contract. Light and dark themes must provide the same keys so a component can read `theme.colors.text.primary` without knowing which theme is active.

## A professional airline theme

`examples/theming/theme.ts` defines an airline theme with:

- Brand colors for primary actions and accents.
- Semantic colors for success, warning, danger, and information.
- Text colors for primary, secondary, inverse, and text on primary surfaces.
- Surface colors for the page canvas, raised panels, muted regions, borders, and focus.
- Spacing steps used by cards, forms, and summaries.
- Typography for family, sizes, weights, and line height.
- Border radius for controls, cards, and pills.
- Responsive breakpoints used by layout rules.

Light and dark themes share that structure. Values differ so that contrast remains intentional in both appearances. Types use `string` and `number` rather than narrow literal unions, so both themes satisfy the same contract.

## Shared tokens across the booking journey

Shared tokens keep the journey visually continuous.

**Flight search** uses surface, border, and text tokens for result cards, and semantic colors for availability.

**Fare selection** uses the same surfaces and text, plus category treatments that still sit on the shared palette.

**Booking** forms use spacing, radius, focus, and danger tokens for fields and validation.

**Checkout** reuses those form tokens so the traveler does not encounter a different control language.

**Payments** use the same surfaces and text, with emphasis tokens for totals and semantic colors for payment status.

If each step defined its own blue and its own card padding, the product would feel assembled from unrelated screens. Tokens make the design system the source of those decisions.

## ThemeProvider

`ThemeProvider` from Styled Components receives a `theme` object and makes it available to styled components rendered beneath it.

```tsx
<ThemeProvider theme={lightTheme}>
  <PaymentSummary currency="EUR" baseFare={420} taxes={86} additionalServices={35} />
</ThemeProvider>
```

Styled interpolations can then read `theme`. Nested providers can override the theme for a subtree, which is useful for an inverted panel, but nesting should stay rare so the active theme remains understandable.

## React Context and theming

Styled Components distributes the theme through React context. A styled component rendered under the provider reads the nearest theme value from that context.

React context is a client rendering mechanism. `useContext` reads the nearest provider above the calling component and subscribes that component to later changes. When the provider value changes, consumers re-render.

Context cannot be consumed directly by Server Components. Server Components do not use hooks or context. A theme that exists only as context is therefore unavailable to Server Component styling that expects to read it.

## TypeScript module augmentation and DefaultTheme

Styled Components types the theme as `DefaultTheme`. By default, that interface is empty, so `theme.colors` is not known to TypeScript.

Module augmentation extends `DefaultTheme` with the application's theme type:

```ts
import type { AirlineTheme } from "./theme";

declare module "styled-components" {
  export interface DefaultTheme extends AirlineTheme {}
}
```

`examples/theming/theme.d.ts` demonstrates that augmentation. After it is part of the TypeScript program, interpolations can read the airline theme shape with type checking.

Module augmentation can affect the entire TypeScript program, because `DefaultTheme` is a shared library interface. Manual integration must check for existing theme declarations before adding another augmentation. Conflicting declarations can make the theme type incorrect for unrelated components.

This collection does not modify `tsconfig.json`. Inclusion of the declaration file is part of optional manual integration.

## Light and dark themes

Light and dark themes are two value sets for one contract. Components read semantic tokens. The active theme supplies the values.

Dark theme design is not an inversion filter. Text, surfaces, borders, and status colors need values that preserve contrast and hierarchy. Focus indicators must remain visible on dark surfaces. Status colors must remain distinguishable and must still be paired with text.

`ThemeProvider.tsx` selects `lightTheme` or `darkTheme` and passes the chosen object to Styled Components.

## CSS Custom Properties

CSS custom properties can carry theme values as CSS variables. A theme class or a root rule assigns `--color-text-primary`, and components read `var(--color-text-primary)`.

This approach shares theme values across rendering boundaries. A Server Component can render markup that uses the variables, and a parent element can supply the current values without React context.

Styled Components v6.4 also provides `createTheme()` for CSS variable theming that can work across Server Components and Client Components. The theming examples in this collection focus on the context-based `ThemeProvider` path, because that is the client theming model being studied. CSS variables remain the recommended bridge when theme values must reach Server Components.

Vanilla Extract themes are built on the same CSS feature. `createTheme` generates a class that assigns custom properties, and style rules read those properties through token references.

## Runtime theme switching

Runtime theme switching changes the active theme after the application is interactive. In the client provider, state holds the current theme name, and the provider passes the corresponding theme object downward.

Switching should update semantic values, not remount the whole application. Components that read the theme re-render with the new values, or, in a custom-property system, the variable assignments change and the existing rules pick up the new values.

Theme persistence is optional product behavior. The example does not store the choice in browser storage, because persistence is unnecessary for demonstrating the theming model and would introduce browser-only state.

## ThemeProvider in the client component environment

`examples/theming/ThemeProvider.tsx` is a Client Component. It uses state, and it renders Styled Components `ThemeProvider`, which depends on context.

The provider accepts typed `children` and exposes theme selection for light and dark appearances. A small control switches the theme after interaction.

Client-side theme context can wrap server-rendered children passed through it. Those children do not become Client Components merely because a client provider surrounds them. They still cannot consume the theme context themselves. Client descendants under the provider can consume it.

## ThemeProvider limitations in Server Components

For Styled Components v6.3 and newer, native RSC styling support and context-based theming are different capabilities.

Native RSC support means a styled component can render in a Server Component and emit styles without a client boundary required by the library itself. It does not mean that `ThemeProvider` can distribute context there.

In Server Components, `ThemeProvider` cannot provide React context. Documentation describes it as a pass-through in that environment. Theme values that styled Server Components need should come from CSS custom properties, such as those produced by `createTheme()`, or from values that do not depend on context.

The payment summary example depends on the client-side theme provider. It is intended to render under that provider, where context is available.

## Deterministic initial theme selection

The first render must choose the same theme on the server and on the client. `ThemeProvider.tsx` starts with `"light"`. That choice is deterministic.

The initial render must not read `window`, `localStorage`, or `matchMedia`. Those APIs are unavailable during server rendering, and a client-only preference could disagree with the server HTML. A mismatch can produce hydration warnings and a visible theme flash.

If a product later restores a saved preference, it should do so after hydration, or it should establish the preference on the server through a request value that both sides can see. The educational provider keeps the initial theme fixed and switches only after user interaction.

## Accessibility implications of theming

### Color contrast

Text and interactive controls must remain readable in every theme. A dark theme that keeps light-theme gray text on a dark surface can fail contrast even if the layout is unchanged. Semantic tokens should be reviewed as pairs: text against its surface, button label against its background, and status text against its badge surface.

### Keyboard focus indicators

Focus styles must remain visible against both light and dark surfaces. A focus ring that uses the surface color, or a low-contrast outline, disappears for keyboard users. The theme should provide a focus color with sufficient contrast in each appearance.

### Reduced motion

Theme switching and decorative animation should respect `prefers-reduced-motion`. Motion must not be required to understand that the theme changed or that a booking action is loading.

### Status indicators that do not depend exclusively on color

Availability, fare category, validation, and payment state must include text or another non-color cue. A red total is not enough to communicate an error. A green badge is not enough to communicate availability. Theme colors can reinforce the message after the message is already present in text.

## Relationship to the Sass lesson

The Sass lesson stored design decisions as compile-time variables, maps, and shared partials. Those values were resolved when Sass compiled to CSS. CSS custom properties remained available for values that must change at runtime.

The theming model in this chapter has the same architectural purpose: name design decisions once and reuse them. The difference is delivery. Sass variables disappear into compiled CSS. A Styled Components theme remains a JavaScript object that client components can switch at runtime. Vanilla Extract themes compile to CSS custom properties, which is closer to a runtime-switchable token layer while remaining statically extracted.

Sass Modules and CSS-in-JS themes can coexist in a migration, but token ownership should stay singular. Two sources of brand color will drift.

## Advantages and limitations

Tokens and themes improve consistency, dark-mode support, and design-system control. They add a contract that components must follow, and they require review when values change.

Context theming is convenient in Client Components and unavailable as a direct Server Component mechanism. CSS custom properties cross that boundary more naturally, at the cost of expressing theme access as CSS variables rather than as object properties.

## Architectural implications

Define primitive, semantic, and component tokens deliberately. Keep light and dark themes on one structural contract. Use context theming inside client boundaries. Use custom properties when theme values must be visible to Server Components. Choose the initial theme deterministically.

The next chapter places these styling models inside Next.js rendering.
