# Architecture and best practices

Font architecture answers who may add a family, where the files come from, which routes download them, and how a team knows the text stayed readable. A loader call in a feature folder does not answer those questions. It only creates another instance.

## What the architecture owns

**Typography architecture** is the path from an approved face to a role in the interface. **Font asset ownership** names the team that may add or replace a file. **Design system governance** names the roles and the sizes everyone else must use. **Resource delivery** is the decision to self-host, to use system fonts, or, rarely, to call an external host from the browser. **Dependency management** includes the build-time fetch that `next/font/google` can perform. **Brand consistency** is the reason a custom face exists. **Internationalization** is the coverage and direction requirement that can veto a face. **Performance, accessibility, privacy, and security** are acceptance checks, not a final polish pass. **Build reproducibility** asks whether tomorrow's build can obtain the same bytes. **Operational scalability** asks whether fifty applications can share one definition. **Maintainability** asks whether a weight can be removed without hunting through features.

## Comparing approaches

**Native system font stacks** have the lowest development and delivery cost. There is no font file, no build-time fetch, and no visitor download. Caching is irrelevant because the operating system already has the face. Visual consistency is the weakness: macOS, Windows, and Android will not draw the same family. Language coverage is as good as the device fonts, which is often better for rare scripts than a Latin web font, and uneven for brand control. Licensing stays with the platform vendor. This is sufficient when the product is a tool, the brand does not depend on a custom face, and immediate text matters. A checkout flow can live here.

**Manually configured external web fonts** are a stylesheet link or a CSS import to a provider. Development looks short. The visitor takes a runtime network dependency, including the provider's availability and its privacy consequences. The build does not need the font, so local builds are easy and production browsing is coupled to the provider. Caching follows the provider's headers. Consistency is good for visitors who receive the file and different when the request fails. Coverage is whatever the provider URL requested. Licensing is the provider's terms plus the font license. The performance cost is an extra origin on the critical path. This approach is rarely the best fit once `next/font` is available, unless a constraint prevents self-hosting and the external request is explicitly accepted.

**Manually self-hosted fonts with `@font-face`** keep ownership of the files and remove the provider from the browser. The team writes descriptors, preloads, and metrics. There is no build-time download if the files are in the repository. Browser caching follows the application's asset headers. Consistency is good. Coverage and licensing are the team's responsibility. The performance result depends entirely on the files and the CSS the team wrote. This remains appropriate when the deployment cannot use `next/font` or when a descriptor must be controlled by hand. It is more code than the loader for the common case.

**`next/font/google`** keeps the catalog convenient and self-hosts the result for the browser. The runtime request to Google is removed for those fonts. The build-time request remains. Asset ownership is shared: Google publishes the family, the build copies the subset it needs, and the application deploys the copy. Caching is then the application's caching. Consistency is good among visitors of the same deployment. Coverage must still be verified. The license is the font's license as offered through Google Fonts, which the team still needs to accept consciously. This fits a product that wants Inter or Geist and can reach the font source during CI.

**`next/font/local`** is the same runtime model with the opposite build model. The files must already be present. There is no public font host in the build. Ownership, versioning, and licensing sit entirely with the organization. This is preferable when the face is corporate, the network is restricted, or the build must be reproducible without an external fetch. It is not preferable when the team wants a catalog font and has no process for storing files, unless they are ready to create that process.

**Variable-font systems** can serve many weights from one resource and simplify tokens, because `font-weight` selects the step. They can also ship unused axes. A variable file is not automatically smaller than the static files it replaces. The system still needs a loading strategy, a fallback, and a coverage check. Variable fonts are a packaging choice inside one of the approaches above, not a seventh source of truth.

No approach is universally superior. System fonts win for critical, brand-light tools. A custom face wins when the brand or the reading experience is part of the product and the team accepts the asset. Local files win over Google acquisition when the build must not depend on a network.

## A structure for a large application

```text
app/
    layout.tsx
shared/
    typography/
        fonts.ts
        typography.css
features/
    checkout/
    reporting/
    administration/
```

`app/layout.tsx` applies the primary variable or class for routes that share the text face. It should not import the reporting monospace face if only reporting uses it. `shared/typography/fonts.ts` is the only module that calls font loaders. It names families, weights, subsets, display, variables, and preload flags. `shared/typography/typography.css` maps those variables onto roles. `features/checkout` uses the roles and does not declare a font. `features/reporting` can use a nested layout that adds the monospace variable for reporting routes. `features/administration` can do the same for a technical face. This tree is conceptual. This lesson does not create it.

Centralizing the loader calls makes weight and subset changes reviewable. Route layouts keep specialized faces off routes that do not need them. The documented preload scope then follows the layout that actually renders the font.

## Internationalization

A multilingual interface needs faces that cover the characters it will display. Language-specific coverage is a font problem. Translation files are not. Fallback chains should include a face that can draw the scripts the product accepts, or the product should load a face that covers them. Localized typography may change line height or a family per script. Right-to-left languages need direction and layout behavior from the internationalization layer. The font still has to contain the Arabic glyphs and to work with Arabic shaping.

Numerical formatting is also separate. `Intl.NumberFormat` chooses separators, currency symbols, and digits according to the locale. The font draws whatever characters that API returns. A face that cannot draw the currency symbol will fall back for that character only, which can make an amount look inconsistent.

Arabic customer names, Spanish destination names, international purchase histories, and multilingual healthcare records are data. A Latin interface font can be enough for Spanish destinations if the subset includes the required accents, and it is not enough for Arabic names. Do not assume the family chosen for English headings covers every writing system in the customer database.

## Security and privacy

Trusted sources are the catalog call you intend or the file your license process stored. An unexpected font URL is a supply-chain input. Content Security Policy `font-src` should name the application asset origin and should not grow a wildcard because a loader was misconfigured. Cross-origin font delivery still needs CORS that matches the font request, including preloads. Self-hosting can remove the external font host from the runtime policy. It does not remove the need to trust the file that was built, the CDN that serves it, or the build job that downloaded it. This lesson does not change a security configuration and does not suggest insecure build workarounds.

## Anti-patterns

Loading extra families, weights, and styles because the catalog offers them increases downloads without a role to serve. Preloading every font, or applying a one-route face in the root layout, spends the first view's budget on unused bytes. Repeating loader calls in every feature fights the documented instance model and makes configuration drift likely.

Ignoring fallback metrics accepts layout shift. Using a decorative face for a transaction total accepts reading errors. Requesting a missing weight and hoping synthesis will look designed accepts a different design from the one that was tested. Assuming every variable font is smaller, or every family covers every language, skips the check that would have caught the opposite.

Treating `subsets` as proof that no other font resource exists overreads the option. The documented job of `subsets` is preload selection, alongside the separate statement that Google Fonts are subset automatically. Assuming `font.variable` changes `font-family` leaves the custom property unused. Circular tokens (`--font-sans: var(--font-sans)`) leave the family invalid. A client boundary whose only job is a font class adds JavaScript the browser did not need.

Assuming `next/font` eliminates browser font downloads confuses self-hosting with "no network." Assuming self-hosting eliminates every external build dependency is true for local files and false for `next/font/google`. Using a file without a license check, or downloading an untrusted font, is an asset-ownership failure. Assuming fallback adjustment guarantees zero CLS overreads a mitigation. Choosing a stack and never looking at rendered fonts or field CLS leaves the decision unfinished.

## Enterprise scenarios

**Airline booking and checkout.** The business need is a completed booking with stable totals and readable references. Typography needs one text face and a clear numeric role. Accessibility needs contrast, 200 percent text resize, and identifiers that do not confuse I, l, and 1. The source can be a system stack or one self-hosted variable sans with `swap` and adjusted fallback. Preload that face only. Weights are the ones the type scale uses, not the full 100–900 set unless the variable file is already the chosen package. Language coverage must include passenger names the airline accepts. Cache the self-hosted file as an application asset. Rendering stays readable if the file is late. The build may use `next/font/google` when CI can reach the source, and local files when it cannot. Decorative marketing faces stay off this route.

**Financial payment dashboard.** The business need is to scan changing amounts. Typography needs tabular figures and a stable line height. Accessibility needs the amount to remain the clearest text on the row. A single text face with `font-variant-numeric: tabular-nums` is enough when the face supports the feature. Do not preload a monospace family for the whole dashboard if only an identifier uses it. Weights can be regular for rows and semibold for the total. Locales format the currency. The font does not calculate it. Caching and self-hosting match the rest of the administration shell. The reason to reject a display face is that the product is a reading tool for money.

**Healthcare administration.** The business need is a correct record under time pressure, including on older devices. Typography should be ordinary, with a technical role for record numbers. Thin weights and unused families are rejected. A small static set or system fonts reduce transfer. Coverage must include patient names in the scripts the provider serves. The build should prefer local, approved files so a clinic network can build without a public font host. Labels must survive text spacing overrides and reflow. The reason is clinical reading, not brand expression.

**International e-commerce.** The business need is a catalogue and a campaign in more than one language. The interface can preload the subset for the storefront language. Product titles and customer data need real coverage tests. A display face can live on the landing route. Checkout uses the text face from the booking scenario. Right-to-left storefronts need both direction and a face that covers the script. `next/font/google` is acceptable for a widely available text face when the build can download it. A market-specific face with a special license belongs in `next/font/local`. The reason to split faces by route is that the campaign and the checkout do not share a budget.

**Internal developer or technical administration platform.** The business need is codes, logs, and configuration. A system sans for chrome and a system or self-hosted monospace for code is a coherent pair. Preload the monospace face only on documentation or log routes if those routes are the ones that render it immediately. Identifiers benefit from a face with a distinct zero. Brand consistency is secondary. Build reproducibility matters more in a locked-down engineering network, so local or system fonts are the default. The reason is that this audience already reads system monospace comfortably, and a custom face must earn its operational cost.

## Conceptual review

Typography fundamentals decide what a face, a weight, and a subset mean. The browser discovers, matches, displays, and paints. CSS expresses the request and the fallback. React renders the class. Next.js prepares the files and the CSS at build time and scopes preloads to the layout or page that uses the font. Font optimization chooses how many of those files exist and when they are requested. Rendering performance shows up in LCP and CLS when text is the content, and it is not the same number as INP. Accessibility checks size, spacing, contrast, reflow, and distinguishable characters. Design systems turn the faces into roles. Enterprise architecture decides who owns the files, which builds may download them, and which routes may see them.

The Metadata lesson is outside this collection.
