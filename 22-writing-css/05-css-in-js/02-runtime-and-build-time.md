# Runtime and build-time styling

The most important implementation split in CSS-in-JS is **when** styles become CSS. Runtime libraries do that work while the application renders. Build-time libraries do that work while the application is compiled. Both can colocate styles with components. They differ in what ships to the browser, what runs on the server, and how dynamic values should be represented.

## What problem this distinction solves

Teams often compare CSS-in-JS libraries by syntax alone. One library uses tagged templates. Another uses typed objects. Syntax affects authoring comfort, but rendering cost and integration requirements follow the execution model.

The distinction answers practical questions:

- Does the browser need styling library code in order to produce CSS?
- Can styles be collected during server rendering and sent with the HTML?
- Can a Server Component import a style without becoming a Client Component?
- What happens when a prop changes from one render to the next?
- Where do caching and reuse occur?

## Runtime CSS-in-JS

Runtime CSS-in-JS keeps style evaluation in the JavaScript that executes as components render. Styled Components is the runtime example used later in this collection. Emotion follows a similar runtime model, with its own APIs.

### Style definition

The author writes a style definition in the component module. In Styled Components, that definition is usually a tagged template attached to an element or component:

```tsx
const AvailabilityText = styled.span<{ $tone: "positive" | "caution" | "critical" }>`
  font-weight: 600;
  color: ${({ $tone }) =>
    $tone === "positive" ? "#0f6b3c" : $tone === "caution" ? "#8a5a00" : "#8a1c1c"};
`;
```

The definition is JavaScript data plus functions. It is not yet a stylesheet rule.

### Style evaluation

When the styled component renders, the library evaluates the definition. Static strings can be processed once and reused. Interpolated functions run with the current props, theme, and other values the library exposes.

Evaluation is what makes prop-driven styling convenient. It is also work that happens on the server during SSR and on the client during hydration and later updates.

### Dynamic interpolation

An interpolation inserts a JavaScript result into the CSS text. A discrete interpolation, such as a fare category, produces one of a small set of results. A continuous interpolation, such as `width: ${progress}%`, can produce a different result for many inputs.

The library typically hashes the resulting CSS to decide whether an equivalent rule already exists. If the result is new, it creates another class or rule set.

### Class name generation

After evaluation, the library associates the resulting CSS with a generated class name and applies that class to the rendered element. Identical results can share a class. Different results receive different classes.

Deterministic class names matter for hydration. The class rendered into server HTML must match the class the client computes for the same props and styles. Compiler transforms that assign stable component identifiers help that match.

### Style injection

Generated rules must reach the document. In the browser, a runtime library inserts CSS into stylesheet objects or style elements. React documents `useInsertionEffect` as the hook intended for CSS-in-JS library authors who must inject styles before layout effects read geometry. Application code should not use `useInsertionEffect` as a substitute for a library's server collection mechanism.

On the server, there is no document to mutate in the same way. The library, or an integration registry, collects the rules that rendering produced so they can be serialized into HTML.

### Style reuse and caching

Runtime libraries cache generated rules so that rendering the same visual result again does not always recreate CSS from scratch. Reuse works best when the result set is small and stable: a few variants, a theme, and static declarations.

Reuse is weaker when interpolations produce many unique strings. A seat map that interpolates a unique color or offset for every seat can create many rules, even if a custom property would have expressed the same variation with one rule.

### Server-side style generation

Runtime CSS-in-JS can generate styles during server rendering as well as in the browser. During SSR, Client Components are rendered to HTML on the server. A runtime library can evaluate their styles at that moment and collect the resulting CSS.

This is why server rendering support is part of the library contract. If styles were generated only after JavaScript loaded in the browser, the first HTML could appear unstyled, and hydration could disagree with the markup.

Server-side generation does not mean every server environment is supported. Styled Components documentation states that its server-side rendering requires the Node.js runtime and that the Edge runtime is not supported for that path.

### Browser-side style generation

After hydration, the library continues to own style updates in the browser. A prop change can evaluate styles again, reuse a cached rule, or insert a new rule. Client-side navigation can render components that were not part of the first HTML, and those components still need their CSS inserted.

Browser generation is also the path used when a component renders only on the client. The first paint then depends on JavaScript inserting styles before the user sees the intended appearance, unless the styles were already present from the server response.

### Runtime JavaScript overhead

Runtime styling adds JavaScript to the client bundle: the library, the style definitions, and the code that evaluates and injects them. It also adds CPU work during render. The size of that cost depends on the library, the number of styled components, how often props change, and how well results are cached.

This collection does not report benchmark numbers. The architectural point is that runtime evaluation is real work, and it should be justified by the styling model the application needs.

## Build-time CSS-in-JS

Build-time CSS-in-JS, often called zero-runtime CSS-in-JS, moves style evaluation to compilation. Vanilla Extract is the build-time example used later in this collection. Panda CSS and StyleX also extract styles ahead of runtime, with different authoring models.

### Static analysis

The compiler must be able to understand the style definition without running the application. Values that depend on request data, browser APIs, or component props at render time cannot be extracted as fixed CSS unless they are represented indirectly.

Static analysis is why `.css.ts` files are constrained. They run in a build context, not in the browser and not as ordinary request-time modules.

### Build-time style evaluation

During the build, the tool evaluates the style module, resolves tokens, and turns object styles into CSS rules. Composition, variants, media queries, and selectors are resolved into static output.

If evaluation fails because a value is not statically known, the style cannot be extracted correctly. That constraint is the main design trade-off of the model.

### CSS extraction

The evaluated rules are written into CSS assets. Those assets can be loaded as stylesheets, which the browser can cache and apply without asking JavaScript to generate the rules.

Extraction is what makes the approach "zero-runtime" for style generation. The application still ships JavaScript for components, routing, and interaction.

### Generated stylesheets

The output is ordinary CSS: class selectors, media queries, pseudo-classes, and custom property declarations. Once extracted, those rules participate in the cascade like other stylesheets.

The generated file is an implementation artifact. Authors reason about the source style module and the exported class names.

### Generated class names

Each extracted rule is associated with a generated class name. The style module exports those names as strings. A component applies them through `className`.

Because the names are produced at build time, importing them does not require the styling library to evaluate CSS in the component runtime.

### Bundler integration

Build-time CSS-in-JS needs the bundler to recognize style modules, evaluate them, and emit the CSS. Vanilla Extract provides framework plugins for that purpose. Without the plugin, a `.css.ts` import is not a complete styling pipeline.

Bundler support is version-specific. The Vanilla Extract Next.js plugin currently documents support for Next.js 16 or newer, with Webpack support and experimental Turbopack support.

### Static variants

A variant is a named, predefined style. Fare categories are a good fit: each category can have its own extracted class. The set is known at build time, so the CSS can exist before any request arrives.

### Runtime selection of pre-generated classes

At runtime, the component chooses which generated class to apply. That selection is ordinary JavaScript. It does not create new CSS.

```tsx
const fareClass = fareCategoryClass[fareCategory];
```

This is the correct dynamic behavior for a finite set of appearances. The runtime selects. The build has already generated.

## Conceptual diagrams

### Runtime approach

```text
Component and style definition
    |
    v
Style evaluation
    |
    v
Generated CSS rules and class names
    |
    v
Server collection or browser insertion
    |
    v
Browser rendering
```

**Component and style definition.** The module declares the component and the styles that belong to it. The definition may include static CSS and interpolations that will read props or theme values.

**Style evaluation.** When the component renders, the library resolves the definition into concrete CSS text. This stage runs on the server during SSR of Client Components, and again in the browser when the client renders or updates.

**Generated CSS rules and class names.** The library turns the evaluated CSS into rules and assigns class names. Cached results can be reused when the same CSS has already been produced.

**Server collection or browser insertion.** During server rendering, collected rules are serialized into the HTML response, often through a framework integration. In the browser, the library inserts rules into the document so the generated classes have matching CSS.

**Browser rendering.** The browser applies the CSS, computes layout, and paints the result. Later updates may return to style evaluation if props or theme values change.

### Build-time approach

```text
TypeScript style definition
    |
    v
Build-time processing
    |
    v
Static CSS and class references
    |
    v
Application assets
    |
    v
Browser rendering
```

**TypeScript style definition.** The author writes typed style objects, tokens, and variants in a style module such as a `.css.ts` file.

**Build-time processing.** The bundler plugin evaluates that module during compilation. The evaluation must succeed from statically known values.

**Static CSS and class references.** Processing emits CSS rules and replaces style definitions with the class name strings that components import.

**Application assets.** The CSS becomes part of the application's stylesheets, and the class references become part of the JavaScript or Server Component output that renders markup.

**Browser rendering.** The browser loads the CSS assets and applies the selected classes. Runtime code may choose among existing classes, but it does not generate the stylesheet.

## Zero-runtime does not mean no JavaScript

A zero-runtime styling library removes style evaluation and CSS generation from the component runtime. The application still contains JavaScript for React components, event handlers, routing, and any runtime class selection.

A Server Component that imports Vanilla Extract classes still participates in the application's JavaScript architecture. The styling library itself does not need to run in the browser to produce those classes' CSS. That is the precise claim.

## Performance considerations

Performance discussion should stay qualitative unless measurements were taken in the same application. This collection does not invent benchmark results.

### JavaScript bundle size

Runtime libraries add their own client code, and styled definitions travel with the components that use them. Build-time libraries aim to keep styling evaluation out of that client code, leaving class name strings and component logic.

Bundle size is only one part of cost. A smaller styling runtime can still be the wrong choice if the team loses needed dynamic behavior or integration support.

### CSS asset size

Extracted CSS grows with the number of distinct rules. Atomic systems such as Panda CSS and StyleX intentionally reuse small declarations, which changes how CSS size grows. Component-scoped extraction grows with component rules and variants.

Runtime libraries also produce CSS, but that CSS may be inserted into the document rather than shipped only as a separate static file. Duplicated rules, unused variants, and unbounded interpolations increase CSS size in either model.

### CPU overhead

Runtime evaluation and style insertion consume CPU during render and update. Build-time extraction moves equivalent work to compilation, which affects build time rather than every render.

CPU cost becomes more visible on large lists, such as flight search results that re-render when filters change. Static classes and cached runtime rules both reduce repeated work. Interpolating unique values on every row does the opposite.

### Style recalculation

When CSS rules are inserted or changed, the browser may need to recalculate styles. React documentation notes that runtime injection of style tags can force the browser to recalculate styles more often, and that injection at the wrong time in the React lifecycle can be slow.

Static stylesheets avoid that insertion pattern for rules that already exist. Changing a class or a custom property can still cause recalculation, because the applied declarations changed. The difference is how often new rules appear.

### Caching opportunities

Static CSS files can be cached by the browser as assets. Runtime CSS that is serialized into HTML travels with that response and is then managed by the library. Cached runtime rules reduce regeneration, but they do not turn runtime CSS into a separately cached stylesheet by themselves.

### Browser rendering

The browser ultimately applies CSS, computes layout, paints, and composites. Both models end there. The delivery path affects when CSS is available for the first paint and how later updates change the applied rules.

### Hydration

Hydration attaches client behavior to server-rendered HTML. The class names and style output produced on the server must match what the client expects for the same initial props.

Runtime libraries need deterministic generation. Theme selection must also be deterministic on the first render. If the server renders a light theme and the client immediately computes a dark theme from `window` or storage, the markup and styles can disagree.

Build-time classes are stable strings, which simplifies the class name side of hydration. The component must still render the same selected class on the server and on the first client pass.

### Streaming

Streaming sends HTML in chunks as rendering progresses. Styles needed by a chunk should be available before or with the content that uses them. Otherwise the user can see unstyled content until later CSS arrives.

Runtime integrations collect styles during rendering and insert them into the stream. Static CSS is already part of the application's stylesheet assets, so streaming mainly depends on those assets being linked correctly.

### Developer experience

Runtime libraries often feel immediate: change a prop interpolation and the component restyles without a separate CSS file. Build-time libraries often feel closer to typed CSS, with editor feedback from style objects and a required compilation step.

Developer experience also includes debugging. Generated class names can be readable or hashed, depending on configuration. Source maps and display names help connect rendered classes back to components.

### Build complexity

Runtime libraries may still need a compiler transform for stable identifiers, display names, and SSR support. Build-time libraries need a plugin that understands their style modules. Both add configuration. The build-time model depends on that configuration more directly, because extraction will not happen without it.

## Frequently changing values and extra classes

Runtime styling can generate additional classes when frequently changing values are interpolated into CSS.

Consider three airline cases.

**Dynamic seat availability.** A seat map may show remaining seats as a number. If each row interpolates `opacity` or a label width from that number, many unique declarations can appear. The availability category is discrete. The remaining count is continuous data. The category can select a class. The count can be text, or a custom property if a visual meter must reflect it.

**Fare categories.** Economy, Premium Economy, Business, and First Class are a closed set. Interpolating the category into a color lookup is acceptable when the lookup returns one of a few static results. The better design is an explicit variant map, so the generated rules correspond to the known categories.

**Booking progress.** Progress changes as the traveler completes search, fare selection, passenger details, seats, and payment. Interpolating `width: ${percent}%` can create a new rule for each percentage that appears. The indicator's track, height, and colors are static. The filled width is the changing value.

## CSS Custom Properties for frequently changing values

A CSS custom property can carry a frequently changing value without generating a new class for every value.

```tsx
const progressStyle = {
  "--booking-progress": `${progressPercent}%`,
} as React.CSSProperties;
```

A stylesheet rule can then use `width: var(--booking-progress)`. One class describes the indicator. Each instance supplies its current value through the custom property.

The same idea works for runtime theme values that should not create a new class for every theme object, and for values that must cross from a server-rendered tree into CSS without context.

Custom properties are not free of rendering work. Changing one still updates the computed style of elements that use it. They avoid the specific problem of multiplying generated rules for values that vary continuously.

## When to use each model

Use runtime CSS-in-JS when the team needs JavaScript-driven style composition, theme objects in component scope, and a library ecosystem that already depends on that model, and when the rendering integration is understood.

Use build-time CSS-in-JS when styles can be known at compile time, Server Component compatibility matters, and the team wants CSS delivered as static assets while keeping typed, colocated definitions.

Use native CSS, Modules, or utilities when those models already solve the problem with less machinery.

## Relationship to previous topics

CSS Modules and Sass Modules already produce scoped classes at build time. Build-time CSS-in-JS is closer to that delivery model, with TypeScript as the authoring language.

Runtime CSS-in-JS is closer to component state. It resembles inline styles in its access to JavaScript values, but it generates real CSS rules and can express selectors and media queries.

## Advantages and limitations

Runtime styling is flexible at render time and can collect server-generated CSS for the first response. It costs runtime work and needs careful hydration, streaming, and client insertion behavior.

Build-time styling produces static CSS and can be imported by Server Components when the library and bundler support that usage. It requires extractable styles and framework integration, and it represents runtime variation through selection or custom properties rather than free interpolation.

## Architectural implications

Choose the execution model before choosing syntax. A design system can expose tokens to either model. A public landing page and a highly interactive seat map may not need the same model. Mixing both in one application is possible, but ownership must be explicit so that tokens, resets, and component styles do not compete without a rule.

The next chapter studies Styled Components as a concrete runtime system.
