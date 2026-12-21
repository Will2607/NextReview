"use client";

import { lazy, Suspense, useState } from "react";
import dynamic from "next/dynamic";

// ============================================================
// 1. REACT.LAZY AND SUSPENSE
// ============================================================

// Declare the lazy component outside the render function.
//
// next/image is used as an available module for demonstrating
// the lazy-loading mechanism without adding dependencies.
//
// This is an educational example, not a recommendation to
// lazy-load every Next.js Image component.

const LazyImage = lazy(() => import("next/image"));

interface ImagePreviewProps {
    src: string;
    alt: string;
    width: number;
    height: number;
}

export function ProductImagePreview({
    src,
    alt,
    width,
    height,
}: ImagePreviewProps) {
    return (
        <Suspense fallback={<p role="status">Loading preview...</p>}>
            <LazyImage
                src={src}
                alt={alt}
                width={width}
                height={height}
            />
        </Suspense>
    );
}

// Suspense displays its fallback when React must wait for
// the component implementation to become available.
//
// It does not automatically represent the loading progress
// of the actual image resource.


// ============================================================
// 2. CONDITIONAL LAZY LOADING
// ============================================================

// The image preview is rendered only after user interaction.
//
// Combining conditional rendering with React.lazy allows
// the component's loading function to be deferred until
// React attempts to render it.

export function OptionalProductPreview(
    props: ImagePreviewProps
) {
    const [isVisible, setIsVisible] = useState(false);

    return (
        <section>
            <h2>Product Details</h2>

            <button
                type="button"
                aria-expanded={isVisible}
                onClick={() => setIsVisible(!isVisible)}
            >
                {isVisible ? "Hide preview" : "Show preview"}
            </button>

            {isVisible && <ProductImagePreview {...props} />}
        </section>
    );
}

// Initial render:
// The preview is not rendered.
//
// User interaction:
// React attempts to render ProductImagePreview.
//
// If the lazy module is not already available, React loads it.
//
// Reopening the preview does not necessarily produce another
// network request because the module may already be cached.


// ============================================================
// 3. NEXT/DYNAMIC
// ============================================================

// This example demonstrates next/dynamic as an alternative
// to React.lazy with an explicit Suspense boundary.
//
// The loading option defines temporary content for the
// dynamic component.

const DynamicImage = dynamic(
    () => import("next/image"),
    {
        loading: () => (
            <p role="status">Loading destination preview...</p>
        ),
    }
);

export function DestinationPreview({
    src,
    alt,
    width,
    height,
}: ImagePreviewProps) {
    const [showPreview, setShowPreview] = useState(false);

    return (
        <section>
            <h2>Destination Information</h2>

            <button
                type="button"
                aria-expanded={showPreview}
                onClick={() => setShowPreview(!showPreview)}
            >
                {showPreview ? "Hide destination" : "View destination"}
            </button>

            {showPreview && (
                <DynamicImage
                    src={src}
                    alt={alt}
                    width={width}
                    height={height}
                />
            )}
        </section>
    );
}

// The React.lazy and next/dynamic examples represent
// alternative implementation patterns.
//
// If both examples are integrated into the same application,
// the underlying module may be shared or already available.


// ============================================================
// 4. STATIC IMPORT VS. DYNAMIC IMPORT
// ============================================================

// STATIC IMPORT:
//
// Imagine that a financial dashboard imports an advanced
// reporting component:
//
// import ReportingDashboard from "./ReportingDashboard";
//
// ReportingDashboard becomes an immediate dependency of
// the importing module.


// DYNAMIC IMPORT:
//
// const ReportingDashboard = dynamic(
//     () => import("./ReportingDashboard")
// );
//
// The bundler can associate the dynamic import with
// separately loadable component resources.


// CONDITIONAL DYNAMIC LOADING:
//
// {showReports && <ReportingDashboard />}
//
// This allows the application to defer rendering the
// reporting component until it becomes necessary.
//
// ReportingDashboard is a hypothetical application module.
// No additional source file is required for this lesson.


// ============================================================
// 5. LAZY LOADING NAMED EXPORTS
// ============================================================

// React.lazy expects the resolved module to expose the
// component through a default property.
//
// If a module provides a named export, the loading Promise
// can be transformed into the required structure.

//
// Hypothetical module:
//
// export function TransactionChart() {
//     return <section>Transaction chart</section>;
// }
//
// React.lazy:
//
// const LazyTransactionChart = lazy(
//     () => import("./TransactionChart").then(
//         (module) => ({
//             default: module.TransactionChart,
//         })
//     )
// );
//
// next/dynamic:
//
// const DynamicTransactionChart = dynamic(
//     () => import("./TransactionChart").then(
//         (module) => module.TransactionChart
//     )
// );
//
// These examples illustrate how named exports can be used
// without changing the original module's export structure.


// ============================================================
// 6. BROWSER-ONLY COMPONENTS
// ============================================================

// Some external interactive map implementations depend on
// browser-specific APIs during module initialization.
//
// The following illustrates how such a component can be
// integrated within a Client Component:
//
// const InteractiveSeatMap = dynamic(
//     () => import("./InteractiveSeatMap"),
//     {
//         ssr: false,
//         loading: () => <p>Loading seat map...</p>,
//     }
// );
//
// The ssr: false option prevents this dynamic component
// from being prerendered on the server.
//
// IMPORTANT:
//
// ssr: false does not automatically mean that the component
// will only load after user interaction.
//
// To defer loading until the customer opens seat selection:
//
// {showSeatSelection && <InteractiveSeatMap />}
//
// InteractiveSeatMap is an illustrative module.
// It must exist before using this configuration in a real
// Next.js application.


// ============================================================
// 7. LAZY LOADING EXTERNAL LIBRARIES
// ============================================================

// Consider an enterprise product catalogue that uses
// Fuse.js to provide advanced fuzzy-search functionality.
//
// The search library may be unnecessary until the user
// submits an actual search.

//
// interface Product {
//     name: string;
//     category: string;
// }
//
// async function searchProducts(
//     products: Product[],
//     query: string
// ) {
//     // Load the external library only when called.
//     const { default: Fuse } = await import("fuse.js");
//
//     const searchEngine = new Fuse(products, {
//         keys: ["name", "category"],
//     });
//
//     return searchEngine.search(query);
// }
//
// The example requires Fuse.js to be installed in an
// application before integration.
//
// No additional dependency is required for this lesson.
//
// The dynamic import loads the library implementation.
// The search method performs the actual business operation.


// ============================================================
// 8. LOADING AND ERROR STATES
// ============================================================

type ExportStatus =
    | "idle"
    | "loading"
    | "success"
    | "error";

interface ReportExportProps {
    exportReport: () => Promise<void>;
}

// The export implementation is supplied by the consumer.
//
// In a real application, exportReport could dynamically
// import a spreadsheet generation library before creating
// the requested report.

export function ReportExportButton({
    exportReport,
}: ReportExportProps) {
    const [status, setStatus] = useState<ExportStatus>("idle");

    async function handleExport(): Promise<void> {
        setStatus("loading");

        try {
            await exportReport();
            setStatus("success");
        } catch {
            // Module loading and export execution can fail
            // independently. Both require error handling.
            setStatus("error");
        }
    }

    return (
        <section>
            <button
                type="button"
                disabled={status === "loading"}
                onClick={handleExport}
            >
                {status === "loading"
                    ? "Generating report..."
                    : "Export report"}
            </button>

            {status === "success" && (
                <p role="status">
                    Report exported successfully.
                </p>
            )}

            {status === "error" && (
                <p role="alert">
                    Unable to export the report. Please try again.
                </p>
            )}
        </section>
    );
}

// This component demonstrates loading and error handling
// around an asynchronous operation.
//
// It does not implement an export service or dynamically
// import an external library by itself.


// ============================================================
// 9. SERVER AND CLIENT COMPONENT BOUNDARIES
// ============================================================

// Recommended conceptual architecture:
//
// ReportPage (Server Component)
//     |
//     +-- Report information
//     +-- Summary statistics
//     |
//     +-- InteractiveReportControls (Client Component)
//             |
//             +-- Dynamically loaded chart
//             +-- Optional export functionality
//
// The surrounding page can remain a Server Component.
//
// Only functionality that requires client-side interaction
// needs to be introduced into the client module graph.
//
// Next.js currently documents limitations when dynamically
// importing Client Components directly from Server Components.
//
// Place deliberate client-side lazy-loading boundaries inside
// Client Components when appropriate.