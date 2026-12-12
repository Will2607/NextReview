# Architecture and best practices

Styling architecture decides who owns visual decisions, how those decisions reach components, and which rendering constraints the styling model must respect. A Senior Frontend Engineer chooses that architecture from product surfaces, design-system needs, and runtime behavior. Syntax is a consequence of that choice.

## Component-driven styling

Component-driven styling gives each component ownership of its own appearance. A flight card owns card layout. A fare badge owns category presentation. A booking button owns control states.

Ownership does not mean isolation from the design system. The component owns structure and state mapping. The design system owns tokens, shared focus treatment, and semantic color. When those layers are clear, a component can be reused without carrying page-specific CSS, and a token change can update many components without rewriting their structure.

## Design system architecture

A design system is a governed set of tokens, components, and usage rules. Styling libraries implement parts of that system. They do not replace governance.

A practical airline design system usually has:

- Primitive tokens for palette and scale values.
- Semantic tokens for purpose, such as primary action, danger, surface, and focus.
- Component tokens for controls that need a dedicated adjustment point.
- Components that consume semantic or component tokens.
- Documentation that says which layer a feature team may extend.

Without governance, CSS-in-JS makes local invention easy. A developer can add a one-off color inside a styled template as quickly as inside a stylesheet. The architecture must make the shared path the normal path.

## Styling ownership

Every visual rule should have an owner.

- Application foundations own resets, base typography, and document-level custom properties.
- The design system owns tokens and shared components.
- Feature components own layout that is specific to a screen, while still consuming shared tokens.
- A page should not restyle another feature's internals through broad selectors.

Unclear ownership produces overrides, duplicated tokens, and styles that break when a component moves.

## Design token governance

Token governance decides how tokens are named, reviewed, changed, and deprecated.

A brand color change should update primitive and semantic mappings, not every flight card. A semantic token should not be renamed casually, because components depend on the name as a contract. Component tokens should exist only when a shared semantic token is not specific enough.

Governance also covers themes. Light and dark values must be reviewed together. A token that exists in one theme and not the other is a contract break.

## Encapsulation

Encapsulation keeps a component's selectors and generated names from colliding with unrelated UI. CSS Modules, Styled Components, and Vanilla Extract all provide a form of local naming.

Encapsulation is a default, not a wall. Global foundations, inherited typography, and custom properties intentionally cross boundaries. The architecture should document those crossings so they remain deliberate.

## Reusability

Reusable styling comes from stable component APIs and shared tokens. A fare badge reused in search, fare selection, and booking confirmation should accept a fare category and render the same variants everywhere.

Reusability fails when a component's styles assume one page layout, one theme literal, or one parent selector. It also fails when variants are encoded as free-form strings instead of a closed set.

## Maintainability

Maintainable styles are easy to find, easy to change, and hard to break accidentally. Colocation helps. Token names help. Small components help.

Maintainability suffers when style abstractions become more complex than the CSS they produce, or when several styling systems describe the same component. A future reader should be able to tell where a color comes from and which state changes it.

## Runtime performance

Runtime performance depends on how much work rendering and updates perform, and on how often the browser must recalculate styles.

Runtime CSS-in-JS evaluates styles and may insert rules. That work should stay proportional to meaningful visual changes. Discrete variants, cached results, and custom properties for continuous values keep the work bounded.

Static CSS still has runtime cost. The browser parses stylesheets, matches selectors, and recalculates when classes or variables change. Zero-runtime styling removes style generation from the component runtime. It does not remove CSS from rendering.

This collection does not invent performance measurements. Architecture should be chosen from the model and then measured in the real application if performance is a requirement.

## Build-time performance

Build-time styling moves evaluation into compilation. Large token graphs, many variants, and extraction plugins add build work. That cost is paid when the application is compiled, not on every traveler interaction.

Build complexity also includes plugin compatibility with the bundler in use. An experimental Turbopack integration is an architectural constraint, not only a setup detail.

## JavaScript bundle size

Runtime styling libraries contribute client JavaScript. Client Component boundaries contribute the modules those components import. A presentational card that could have remained a Server Component may add client JavaScript if it is marked as a client module only to satisfy a styling choice.

Bundle size should be considered together with rendering boundaries. Moving a static result list to the client for styling convenience can cost more than the styling library itself.

## CSS asset size

CSS size grows with unique rules, duplicated declarations, and unused variants shipped to every page. Atomic systems trade repeated declarations for many small shared rules. Component-scoped systems trade that for rules grouped by component.

The architectural concern is unused and unbounded CSS. Generate the variants the product needs. Do not generate a rule for every possible numeric value.

## Accessibility

Styling architecture must preserve accessibility in every theme and state.

- Contrast must hold for text, controls, and status surfaces.
- Keyboard focus must remain visible.
- Reduced motion preferences must be respected.
- Status must not depend on color alone.
- Disabled and loading controls must expose their state to assistive technology.
- Semantic HTML must survive styling abstractions. A styled button should still be a button.

A design system that centralizes focus and status patterns makes these requirements easier to keep consistent.

## Rendering compatibility

A styling choice is also a rendering choice.

Server Components can consume static classes. They cannot consume React context. Client Components can use context theming and interactive state, and they still render on the server before hydration.

Runtime CSS-in-JS used in Client Components needs a server collection story if the first HTML must be styled. Build-time CSS needs bundler integration. Inline styles work across rendering models but cannot express the full CSS language.

Choosing a library without checking Server Component, streaming, and hydration behavior creates integration debt immediately.

## Dependency management

Each styling library is a dependency with versions, types, plugins, and rendering assumptions. Adding one is justified when it owns a clear part of the architecture.

Version changes can alter server style emission, theming, and registry requirements. Styled Components v6.4.x is a specific baseline. Later versions may behave differently. Vanilla Extract plugin behavior can change between releases, including experimental bundler support.

Dependencies should be upgraded deliberately, with the rendering integration reviewed as part of the upgrade.

## Library migration costs

Migration cost includes rewriting styles, replacing tokens, changing component APIs, updating server integration, and retraining the team.

A migration from runtime CSS-in-JS to static CSS is not only a syntax conversion. Theme access, dynamic values, and client boundaries may all change. A migration from global CSS to Modules is smaller if class names are already component-oriented.

The cost is a reason to choose ownership carefully at the start, and a reason not to mix libraries casually.

## Technical debt

Styling debt appears as duplicated tokens, unbounded dynamic classes, global overrides, inaccessible states, and components whose styling model no longer matches their rendering model.

Debt also appears when a library is kept only because it is already present, even though the surface no longer needs its runtime behavior. The reverse is also debt: removing a library before its integration responsibilities are understood.

## Comparing styling approaches

The comparison below describes architectural trade-offs. A table can summarize later, but the differences need explanation.

### Global CSS

Global CSS is the simplest delivery model. Rules live in stylesheets, the browser caches them, and every page can share foundations. It fits resets, base type, and document tokens.

The limitation is the global namespace and the ease of accidental coupling. Global CSS is a poor owner for component variants, but a good owner for application foundations.

### CSS Modules

CSS Modules keep CSS authorship and add local class names. They fit component styles that are mostly static and teams that want stylesheets rather than JavaScript style definitions.

They integrate naturally with Server Components because importing a class mapping does not require a styling runtime. Dynamic appearance is expressed by choosing classes or setting custom properties. They do not provide a JavaScript theme object by themselves.

### Tailwind CSS

Tailwind expresses design decisions as utility classes. It fits teams that want a constrained visual language and styling visible in markup. Tokens can be represented as theme utilities.

The trade-off is markup density and the need for design discipline so utilities do not become an ungoverned second language. Tailwind does not require a CSS-in-JS runtime. It is a different authoring model, not a lesser one.

### Sass

Sass adds compile-time structure to stylesheets: variables, mixins, functions, and modules. It fits large stylesheet systems that benefit from that structure. The browser still receives CSS.

Sass variables are resolved at compile time. Runtime theme switching still needs CSS custom properties or another runtime mechanism. Sass does not by itself solve component scoping.

### Sass Modules

Sass Modules combine Sass compilation with CSS Module scoping. They fit component styles that want both local names and Sass structure.

They remain stylesheet-oriented. They are a strong choice when the team wants CSS files, local scope, and compile-time helpers without a CSS-in-JS runtime.

### React inline styles

Inline styles apply dynamic declarations to one element. They fit values known only at render time, especially continuous values.

They cannot express pseudo-classes, media queries, or shared selectors. They have high cascade precedence and are a poor system for reusable design. They complement class-based styling. They do not replace it.

### Styled Components

Styled Components provides runtime component styling with tagged templates, generated classes, props, and theme context. It fits interactive client surfaces and component libraries already built around that model.

It requires attention to module-scope declarations, transient props, server style collection for Client Components, and the limits of context theming in Server Components. It is expressive, and that expressiveness needs boundaries.

### Emotion

Emotion is a runtime CSS-in-JS library that supports string and object styles. Its React package provides a `css` prop and a `styled` API. Theming and composition are part of its model.

Architecturally it occupies a similar place to Styled Components: colocated runtime styles with server rendering requirements. The Next.js CSS-in-JS guide lists Emotion as still working on App Router support, so adoption in the App Router needs current compatibility verification rather than an assumption of parity with Styled Components.

### Styled JSX

Styled JSX colocates CSS with JSX and scopes it to the component. It is closer to writing CSS strings inside components than to a theme-object design system.

Next.js documents a Client Component registry for Styled JSX in the App Router, using `v5.1.0` or newer for that path. It can be appropriate for scoped component CSS, with the same need to respect client boundaries and server style collection.

### Vanilla Extract

Vanilla Extract provides typed, colocated style definitions and extracts CSS at build time. It fits design systems that want TypeScript tokens and variants while keeping CSS static and class imports usable from Server Components.

It requires plugin integration and statically extractable styles. Runtime variation is expressed by selecting generated classes or by supplying custom properties.

### Panda CSS

Panda CSS generates atomic CSS at build time from style objects, recipes, and tokens. It fits teams that want a generated, typed styling system with variants and theme support.

Its architectural center is the generated system and atomic reuse. It adds its own build pipeline and generated imports. It is a design-system engine more than a thin class-name helper.

### StyleX

StyleX compiles colocated styles toward atomic CSS, aiming for predictable output and authoring that feels close to inline styles.

It fits large applications that want static atomic CSS and compiler-enforced constraints. It requires its compiler model and is a poor fit if the team expects arbitrary runtime CSS generation.

### Complementary comparison

| Approach | Style ownership | Typical delivery | Dynamic styling | Rendering note |
| --- | --- | --- | --- | --- |
| Global CSS | Document or feature stylesheet | Static CSS | Classes and custom properties | Works across rendering models |
| CSS Modules | Component stylesheet | Static scoped CSS | Class selection | Import does not require a client boundary |
| Tailwind CSS | Utility system | Generated utility CSS | Conditional class names | Import does not require a client boundary |
| Sass | Stylesheet system | Compiled CSS | Classes and custom properties | Compilation happens before runtime |
| Sass Modules | Component Sass file | Compiled scoped CSS | Class selection | Same rendering profile as CSS Modules |
| Inline styles | Element instance | Style attribute | Direct values | Limited CSS features |
| Styled Components | Styled React component | Runtime generated CSS | Props, variants, theme | Client SSR needs collection; RSC support depends on version |
| Emotion | Component or css prop | Runtime generated CSS | Props, css prop, theme | Verify App Router support for the chosen version |
| Styled JSX | Component CSS string | Scoped generated CSS | Limited compared with theme libraries | Client registry documented for App Router |
| Vanilla Extract | `.css.ts` module | Extracted static CSS | Variant selection and variables | Class imports can stay in Server Components |
| Panda CSS | Generated styling system | Extracted atomic CSS | Recipes and conditions | Build integration required |
| StyleX | Colocated style objects | Extracted atomic CSS | Compiled composition | Build integration required |

The table is a map. The selection still depends on the surface, the team, and the rendering model.

## Anti-patterns

### Creating styled components inside render functions

A styled component created during render gets a new identity every time. React remounts it, and style generation can repeat. Declare styled components at module scope.

### Generating unnecessary dynamic classes

A class generated for a value that could have been a variant or a custom property increases CSS and weakens caching. Generate classes for distinct appearances, not for every data value.

### Interpolating frequently changing numeric values

Progress, offsets, and meters change often. Interpolating them into runtime CSS can create many rules. Pass the number through a custom property or an inline value, and keep the rule static.

### Excessively complex style abstractions

A helper that accepts dozens of options and emits CSS can become harder to understand than the styles it replaces. Abstract repeated design decisions. Leave one-off layout readable.

### Mixing business logic with styling logic

A style interpolation should not decide fare eligibility, call a booking API, or mutate application state. Compute business state first. Map the resulting presentation state to styles.

### Uncontrolled global styles

Global rules that target generic elements or shared class names can restyle unrelated screens. Keep global CSS limited to foundations, and give it an owner.

### Excessive dependency on React Context

Context is appropriate for client theme distribution. It is a poor dependency for every presentational value, and it is unavailable to Server Components. Prefer props and CSS variables when context is not required.

### Unnecessary Client Component boundaries

A component should become a Client Component because it needs client behavior, not because a style import was misunderstood. Unnecessary boundaries increase client JavaScript and can pull presentational trees into the client bundle.

### Ignoring SSR and streaming requirements

Runtime styles that appear only after hydration can flash unstyled content. Streaming can emit content in chunks whose styles must be inserted in time. Server rendering support is part of the styling architecture.

### Assuming zero-runtime means zero performance cost

Extracted CSS still has to be downloaded, parsed, and applied. Large stylesheets, unused variants, and expensive selectors still affect rendering. Zero-runtime describes style generation, not the absence of CSS cost.

### Mixing multiple styling libraries without clear ownership

Using Modules for one card, Styled Components for another, and utilities for a third can be valid during migration. It becomes debt when no rule says which system owns tokens, resets, and shared components.

### Using CSS-in-JS when native CSS solves the problem adequately

If a component needs static layout, hover, and a media query, CSS Modules or ordinary CSS may already be enough. CSS-in-JS should earn its place through colocation, typing, theming, or design-system constraints that the simpler model does not satisfy.

## A possible architecture for an enterprise airline booking platform

An enterprise booking platform has public marketing pages, high-volume search, transactional forms, and a shared design system. One styling model can serve all of them, but the surfaces have different constraints.

A coherent architecture could look like this:

- Global CSS owns the reset, base typography, and document-level custom properties.
- The design system owns tokens and shared components such as buttons, badges, fields, and summaries.
- Public content pages prefer static CSS and Server Components.
- Search results prefer static component styles that can render on the server and scale across many cards.
- Interactive booking controls can use client styling where state, focus management, and theme switching require it.
- Dynamic numeric values use custom properties rather than generated classes.
- One token source feeds every surface.

The exact library can vary. The ownership rules should not.

## How styling decisions affect product surfaces

### Public landing pages

Landing pages are content-heavy and often statically rendered. They benefit from cacheable CSS, Server Components, and little client JavaScript. Global CSS, Modules, Sass Modules, utilities, or extracted CSS-in-JS all fit. Runtime styling is rarely justified for static marketing layout.

### Flight search results

Search results render many similar cards. Static classes keep each card inexpensive to render and easy to style on the server. Availability and fare category should select variants. Result lists should not interpolate unique style rules per row.

### Fare selection

Fare selection needs clear variants, selected state, and accessible comparison. Discrete styles matter more than free-form interpolation. Shared tokens keep fare cards aligned with search results.

### Booking forms

Forms need field layout, validation, focus, and disabled states. Native CSS features are essential. If the form is interactive, a Client Component boundary may already exist for state. Styling can follow that boundary without forcing the surrounding page to become client-only.

### Seat selection

Seat maps are interactive and dense. Selection state, availability, and keyboard movement matter more than decorative runtime styling. Static classes for seat states, plus custom properties for any continuous visual values, keep the map predictable. Accessibility requires labels and states that are not color-only.

### Checkout

Checkout should feel continuous with booking. Shared form components and tokens matter more than a new styling approach. Loading and error states must remain visible and announced.

### Payment summaries

Payment summaries present calculated amounts. Formatting belongs in presentation helpers. Styling belongs to theme tokens for surfaces, text, and emphasis. The summary should not compute payment authorization, and it should not invent local currency styles that disagree with the rest of checkout.

### Shared design systems

The design system is the place where tokens, variants, focus treatment, and component APIs are defined. Feature teams consume it. If the design system uses Vanilla Extract, feature code should consume its classes and tokens rather than restyling shared components with another library. If the design system uses Styled Components, theme and registry integration become part of the system contract.

## Architectural decision scenarios

### Scenario: public marketing site for a new route

**Requirements.** The page is mostly static, should render quickly, and should remain readable without client interaction. Brand tokens must match the booking product.

**Candidate approaches.** Global CSS, CSS Modules, Sass Modules, Tailwind CSS, or Vanilla Extract.

**Advantages.** Static CSS is cacheable and compatible with Server Components. Tokens keep the marketing page aligned with the product.

**Limitations.** A runtime theme switcher is unnecessary for the first version. Adding Styled Components would introduce integration work without a matching interaction need.

**Rendering implications.** Server Components can import static classes. The page can stay mostly server-rendered.

**Selection.** CSS Modules or Vanilla Extract, depending on whether the design system already standardizes on TypeScript style modules. Native CSS is sufficient if the team does not need the extra typing model.

### Scenario: flight search results with availability states

**Requirements.** Many cards, discrete availability states, responsive layout, and server rendering of results.

**Candidate approaches.** CSS Modules, Vanilla Extract, or Styled Components in Client Components.

**Advantages.** Static variants express availability and fare category. Vanilla Extract keeps class imports compatible with Server Components. Modules do the same with CSS files.

**Limitations.** Styled Components can express the same UI, but Client Component usage would add client JavaScript to a large list unless the cards truly need client behavior.

**Rendering implications.** Server-rendered results should include their CSS in the initial response. Static CSS does that through stylesheets. Runtime Client Component styles need collection.

**Selection.** Vanilla Extract or CSS Modules. Availability remains visible as text, with color as reinforcement.

### Scenario: themed payment summary in an interactive checkout

**Requirements.** Light and dark themes, semantic totals, currency formatting, and client-side theme switching.

**Candidate approaches.** Styled Components with `ThemeProvider`, or static classes with CSS custom properties.

**Advantages.** Context theming is convenient inside the checkout client boundary. Custom properties can theme both client and server markup.

**Limitations.** Context theming cannot be consumed by Server Components. A deterministic initial theme is required to avoid hydration mismatch.

**Rendering implications.** The theme provider is a Client Component. The summary can render under it. The initial theme must match on server and client.

**Selection.** Styled Components theming if checkout is already a client surface and the design system uses that theme object. CSS custom properties if the summary must also render in Server Components.

### Scenario: seat map with frequent visual updates

**Requirements.** Many seats, frequent selection changes, keyboard access, and no unnecessary style generation.

**Candidate approaches.** Static state classes, CSS custom properties, or runtime interpolation.

**Advantages.** Static classes represent available, selected, occupied, and blocked states. Custom properties can carry any continuous highlight values.

**Limitations.** Interpolating a unique style for every seat update can create unnecessary rules and extra rendering work.

**Rendering implications.** Interaction requires a Client Component. The styles themselves can still be static classes generated ahead of time or written as Modules.

**Selection.** Static classes for discrete seat states, with text or accessible names for each state. Avoid runtime class generation for frequently changing numeric values.

### Scenario: shared design system consumed by several booking applications

**Requirements.** One token contract, typed variants, predictable CSS, and consumption from more than one application.

**Candidate approaches.** Vanilla Extract, Panda CSS, StyleX, Sass Modules, or Styled Components.

**Advantages.** Build-time systems can publish tokens and components with static CSS. Styled Components can publish themed components if every consumer supports the runtime and its server integration.

**Limitations.** A runtime design system imposes client and SSR requirements on every consumer. A build-time system imposes compiler integration on every consumer.

**Rendering implications.** Server Component consumers benefit from static class exports. Client-only theme context limits where themed components can run.

**Selection.** A build-time system such as Vanilla Extract when consumers include Server Components and want extracted CSS. The deciding factor is the consumer rendering model, not the authoring syntax alone.

## Conceptual review of the Writing CSS category

The Writing CSS category has moved from document styling toward component architecture.

**Global CSS** established the cascade, specificity, inheritance, and the shared namespace. It remains the right place for foundations.

**CSS Modules** kept CSS files and added local class names. They showed that encapsulation can exist without moving styles into JavaScript.

**Tailwind CSS** showed a utility-oriented design language, where constraints and tokens live in the styling system and composition happens in markup.

**Sass** showed compile-time structure for stylesheets, and Sass Modules combined that structure with local scope. Compile-time variables and runtime custom properties solved different problems.

**CSS-in-JS** showed that styles can be authored in the component language, either at runtime or at build time. It also showed that rendering boundaries, hydration, streaming, and token architecture matter as much as syntax.

Across the category, the durable ideas are the same. CSS is still what the browser applies. Encapsulation needs an owner. Tokens need governance. Dynamic values need a representation that matches how often they change. Accessibility is part of styling, not a later pass. The best approach is the one that fits the surface and the rendering model with the least unnecessary machinery.

This review closes the Writing CSS category. It does not continue into later roadmap topics.
