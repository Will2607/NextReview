
// ============================================================
// MARKDOWN AND MDX IN NEXT.JS
// Next.js 16 - React 19 - TypeScript - App Router
// ============================================================


// ============================================================
// 1. MARKDOWN DOCUMENT
// ============================================================

/*
 * Business scenario: an airline help centre.
 *
 * Markdown represents structured textual content without
 * requiring the author to write every HTML element manually.
 */

const baggagePolicyMarkdown = `
# Baggage Policy

Passengers must comply with the baggage allowance associated
with their selected fare.

## Cabin Baggage

- Check the maximum permitted dimensions.
- Follow the applicable weight restrictions.
- Review the list of prohibited items.

## Additional Baggage

Passengers may purchase additional baggage according to
the conditions of their reservation.
`;

/*
 * This string contains Markdown source.
 *
 * TypeScript does not automatically transform it into HTML.
 * A Markdown processor is required for actual rendering.
 */


// ============================================================
// 2. MDX DOCUMENT WITH AN EMBEDDED COMPONENT
// ============================================================

/*
 * Business scenario: a banking help centre.
 *
 * MDX combines conventional Markdown with JSX components
 * and JavaScript module syntax.
 */

const paymentStatusMdx = `
import { Callout } from "@/components/mdx/callout";

# Payment Status

Every payment transaction has an associated processing status.

## Available Statuses

- **Pending:** The transaction is being processed.
- **Approved:** The transaction was successfully authorized.
- **Declined:** The transaction was not authorized.

<Callout variant="info">
  The payment status may change while the transaction
  is being processed.
</Callout>
`;

/*
 * The Callout component must exist in the application.
 *
 * The MDX compiler transforms the document into a component
 * that can render both Markdown content and the imported
 * React component.
 */


// ============================================================
// 3. NEXT.JS MDX CONFIGURATION
// ============================================================

/*
 * Intended file: next.config.mjs
 *
 * This example assumes the required MDX packages are
 * already installed in an existing Next.js application.
 *
 * import createMDX from "@next/mdx";
 *
 * const withMDX = createMDX({});
 *
 * const nextConfig = {
 *   pageExtensions: ["js", "jsx", "ts", "tsx", "mdx"],
 * };
 *
 * export default withMDX(nextConfig);
 *
 * The configuration preserves conventional application
 * extensions while introducing the MDX page extension.
 *
 * The MDX wrapper integrates document compilation with
 * the Next.js configuration.
 *
 * Existing framework settings must be preserved.
 *
 * This is a configuration reference, not an active
 * configuration for this learning collection.
 */


// ============================================================
// 4. REUSABLE CONTENT COMPONENT
// ============================================================

/*
 * Intended file: src/components/mdx/callout.tsx
 *
 * import type { ReactNode } from "react";
 *
 * interface CalloutProps {
 *   children: ReactNode;
 *   variant?: "info" | "warning";
 * }
 *
 * export function Callout({
 *   children,
 *   variant = "info",
 * }: CalloutProps) {
 *   const backgroundColor =
 *     variant === "warning" ? "#fff4d6" : "#e8f1ff";
 *
 *   return (
 *     <aside
 *       style={{
 *         backgroundColor,
 *         color: "#1f2937",
 *         padding: "1rem",
 *         borderRadius: "0.5rem",
 *       }}
 *     >
 *       {children}
 *     </aside>
 *   );
 * }
 *
 * Callout is a reusable presentation component.
 *
 * The MDX document determines the message, while the
 * component determines how that message is displayed.
 *
 * No client boundary is required for this static component.
 */


// ============================================================
// 5. GLOBAL MDX COMPONENT MAPPINGS
// ============================================================

/*
 * Intended file: src/mdx-components.tsx
 *
 * import type { MDXComponents } from "mdx/types";
 * import { Callout } from "@/components/mdx/callout";
 *
 * const components: MDXComponents = {
 *   h1: ({ children }) => (
 *     <h1
 *       style={{
 *         fontSize: "2rem",
 *         fontWeight: 700,
 *       }}
 *     >
 *       {children}
 *     </h1>
 *   ),
 *
 *   Callout,
 * };
 *
 * export function useMDXComponents(): MDXComponents {
 *   return components;
 * }
 *
 * The h1 mapping customizes the presentation of Markdown
 * first-level headings.
 *
 * The Callout mapping makes the reusable component
 * available to participating MDX documents.
 *
 * This file is required when using @next/mdx with
 * the Next.js App Router.
 */


// ============================================================
// 6. FILE-BASED MDX ROUTING
// ============================================================

/*
 * Intended file: src/app/help/baggage/page.mdx
 *
 * This MDX document acts directly as a route page.
 */

const baggagePageMdx = `
export const metadata = {
  title: "Baggage Policy",
  description: "Review baggage conditions and requirements."
};

# Baggage Policy

Review the baggage allowance applicable to your reservation.

<Callout variant="warning">
  Additional baggage charges may apply depending on your fare.
</Callout>
`;

/*
 * Expected application route:
 *
 * /help/baggage
 *
 * The metadata export provides supported Next.js
 * page-level metadata.
 *
 * Callout can be resolved through the global MDX
 * component mapping.
 */


// ============================================================
// 7. IMPORTING MDX INTO A REACT PAGE
// ============================================================

/*
 * Intended content file:
 * src/content/payment-status.mdx
 *
 * Intended page:
 * src/app/help/payments/page.tsx
 *
 * import PaymentStatusArticle
 *   from "@/content/payment-status.mdx";
 *
 * export default function PaymentsHelpPage() {
 *   return (
 *     <main>
 *       <PaymentStatusArticle />
 *     </main>
 *   );
 * }
 *
 * The route remains responsible for page composition.
 *
 * The MDX document remains responsible for the
 * editorial content.
 */


// ============================================================
// 8. INTERACTIVE CLIENT COMPONENTS IN MDX
// ============================================================

/*
 * Business scenario: digital banking documentation.
 *
 * Intended file:
 * src/components/mdx/transfer-fee-example.tsx
 *
 * "use client";
 *
 * import { useState } from "react";
 *
 * export function TransferFeeExample() {
 *   const [amount, setAmount] = useState(100);
 *
 *   // Fictional fee used only to demonstrate interactivity.
 *   const estimatedFee = amount * 0.01;
 *
 *   return (
 *     <section>
 *       <label>
 *         Transfer amount (USD)
 *
 *         <input
 *           type="number"
 *           min={0}
 *           value={amount}
 *           onChange={(event) => {
 *             const value = event.currentTarget.valueAsNumber;
 *
 *             setAmount(
 *               Number.isFinite(value)
 *                 ? Math.max(0, value)
 *                 : 0
 *             );
 *           }}
 *         />
 *       </label>
 *
 *       <p>
 *         Illustrative fee: USD {estimatedFee.toFixed(2)}
 *       </p>
 *     </section>
 *   );
 * }
 *
 * This component requires React state and browser-side
 * interaction, so it establishes a client boundary.
 *
 * The containing MDX document does not need to become
 * a Client Component.
 */

const transferGuideMdx = `
import { TransferFeeExample } from
  "@/components/mdx/transfer-fee-example";

# Digital Transfer Guide

The total cost of a transfer may depend on the payment
method and provider.

## Interactive Example

<TransferFeeExample />

The displayed fee is illustrative and is not a provider quote.
`;


// ============================================================
// 9. FRONTMATTER REPRESENTATION
// ============================================================

/*
 * Frontmatter stores editorial metadata separately
 * from the visible document content.
 *
 * YAML frontmatter requires additional processing
 * when using @next/mdx.
 */

const articleWithFrontmatter = `
---
title: Payment Status
description: Understand payment processing statuses.
category: Payments
author: Documentation Team
publishedAt: "2027-01-01"
---

# Payment Status

Learn how to interpret transaction processing results.
`;


// ============================================================
// 10. METADATA THROUGH MDX EXPORTS
// ============================================================

/*
 * MDX can expose structured information through
 * JavaScript exports.
 *
 * This is an alternative to YAML frontmatter.
 */

const articleWithMetadataExport = `
export const articleInfo = {
  title: "Transfer Limits",
  category: "Banking",
  author: "Documentation Team"
};

# Transfer Limits

Transfer limits may depend on account conditions
and applicable security policies.
`;

/*
 * Custom named exports can be consumed by the
 * content-management layer.
 *
 * Additional TypeScript declarations may be needed
 * when importing those named exports from MDX files.
 */


// ============================================================
// 11. CONTENT REGISTRY
// ============================================================

/*
 * A content registry can provide a predictable catalogue
 * of available documentation articles.
 *
 * The metadata is independent of the document renderer.
 */

interface ArticleMetadata {
  slug: string;
  title: string;
  description: string;
  category: "Payments" | "Banking";
}

const articleRegistry: readonly ArticleMetadata[] = [
  {
    slug: "payment-status",
    title: "Payment Status",
    description:
      "Understand payment processing statuses.",
    category: "Payments",
  },
  {
    slug: "transfer-limits",
    title: "Transfer Limits",
    description:
      "Understand the conditions that affect transfer limits.",
    category: "Banking",
  },
];

/*
 * Resolves metadata for a known content slug.
 *
 * Unknown slugs return undefined rather than
 * resolving arbitrary document paths.
 */

function findArticle(
  slug: string,
): ArticleMetadata | undefined {
  return articleRegistry.find(
    (article) => article.slug === slug,
  );
}

/*
 * Produces the known route parameters that can be
 * consumed by generateStaticParams in Next.js.
 */

function getArticleRouteParameters(): Array<{
  slug: string;
}> {
  return articleRegistry.map((article) => ({
    slug: article.slug,
  }));
}

const selectedArticle = findArticle("payment-status");

const articleRouteParameters =
  getArticleRouteParameters();

/*
 * Expected route parameters:
 *
 * [
 *   { slug: "payment-status" },
 *   { slug: "transfer-limits" }
 * ]
 */


// ============================================================
// 12. DYNAMIC MDX ROUTING
// ============================================================

/*
 * Intended file:
 * src/app/help/[slug]/page.tsx
 *
 * Content files:
 *
 * src/content/payment-status.mdx
 * src/content/transfer-limits.mdx
 *
 * import { notFound } from "next/navigation";
 *
 * const contentLoaders = {
 *   "payment-status": () =>
 *     import("@/content/payment-status.mdx"),
 *
 *   "transfer-limits": () =>
 *     import("@/content/transfer-limits.mdx"),
 * };
 *
 * type ContentSlug = keyof typeof contentLoaders;
 *
 * function isContentSlug(
 *   slug: string
 * ): slug is ContentSlug {
 *   return Object.prototype.hasOwnProperty.call(
 *     contentLoaders,
 *     slug
 *   );
 * }
 *
 * export function generateStaticParams() {
 *   return Object.keys(contentLoaders).map((slug) => ({
 *     slug,
 *   }));
 * }
 *
 * export default async function HelpArticlePage({
 *   params,
 * }: {
 *   params: Promise<{ slug: string }>;
 * }) {
 *   const { slug } = await params;
 *
 *   if (!isContentSlug(slug)) {
 *     notFound();
 *   }
 *
 *   const { default: Article } =
 *     await contentLoaders[slug]();
 *
 *   return (
 *     <article>
 *       <Article />
 *     </article>
 *   );
 * }
 *
 * The explicit loader registry restricts content selection
 * to known application documents.
 *
 * Next.js 16 exposes dynamic route parameters as promises,
 * which must be resolved before accessing their properties.
 *
 * generateStaticParams provides known slugs for
 * eligible prerendered routes.
 */


// ============================================================
// 13. SHARED CONTENT LAYOUT
// ============================================================

/*
 * Intended file: src/app/help/layout.tsx
 *
 * import type { ReactNode } from "react";
 *
 * export default function HelpLayout({
 *   children,
 * }: {
 *   children: ReactNode;
 * }) {
 *   return (
 *     <section
 *       style={{
 *         maxWidth: "48rem",
 *         margin: "0 auto",
 *         padding: "2rem",
 *       }}
 *     >
 *       {children}
 *     </section>
 *   );
 * }
 *
 * The layout establishes a shared content presentation.
 *
 * Individual MDX documents can focus on editorial
 * information instead of duplicating layout structure.
 */


// ============================================================
// 14. REMARK AND REHYPE WITH TURBOPACK
// ============================================================

/*
 * Intended file: next.config.mjs
 *
 * This configuration assumes compatible versions of
 * the following additional plugins are already installed:
 *
 * - remark-gfm
 * - rehype-slug
 *
 * import createMDX from "@next/mdx";
 *
 * const withMDX = createMDX({
 *   options: {
 *     remarkPlugins: ["remark-gfm"],
 *     rehypePlugins: ["rehype-slug"],
 *   },
 * });
 *
 * const nextConfig = {
 *   pageExtensions: ["js", "jsx", "ts", "tsx", "mdx"],
 * };
 *
 * export default withMDX(nextConfig);
 *
 * remark-gfm introduces additional Markdown features,
 * including GitHub Flavored Markdown tables.
 *
 * rehype-slug adds identifiers to generated headings.
 *
 * Strings identify the plugins for the compatible
 * Turbopack integration.
 *
 * Plugin options must satisfy the bundler's
 * serialization requirements.
 */


// ============================================================
// 15. EXTENDED MARKDOWN REPRESENTATION
// ============================================================

/*
 * Example of a Markdown table that can be processed
 * using appropriate GitHub Flavored Markdown support.
 */

const paymentStatusTable = `
# Payment Status Reference

| Status   | Description                    |
| -------- | ------------------------------ |
| Pending  | The payment is processing.     |
| Approved | The payment was authorized.    |
| Declined | The payment was not authorized. |
`;

/*
 * Table support depends on the Markdown processor
 * and its configured syntax extensions.
 */


// ============================================================
// 16. SECURITY AND CONTENT TRUST
// ============================================================

/*
 * Local MDX documents reviewed as application source code
 * can be compiled through the application's MDX pipeline.
 *
 * Remote MDX must not be treated as ordinary trusted text
 * merely because it is retrieved from an HTTPS endpoint.
 *
 * MDX may contain executable JavaScript and JSX.
 *
 * Untrusted user-generated content should generally be
 * processed through a restricted Markdown renderer with
 * appropriate HTML sanitization and URL validation.
 *
 * HTML sanitization does not make arbitrary MDX
 * execution safe.
 *
 * This collection intentionally does not retrieve,
 * compile, or execute external MDX content.
 */


// ============================================================
// 17. MODULE EXPORTS
// ============================================================

export {
  baggagePolicyMarkdown,
  paymentStatusMdx,
  baggagePageMdx,
  transferGuideMdx,
  articleWithFrontmatter,
  articleWithMetadataExport,
  articleRegistry,
  findArticle,
  getArticleRouteParameters,
  selectedArticle,
  articleRouteParameters,
  paymentStatusTable,
};

export type {
  ArticleMetadata,
};
