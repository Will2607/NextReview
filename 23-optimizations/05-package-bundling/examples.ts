import type { NextConfig } from "next";

// ============================================================
// 1. TREE SHAKING
// ============================================================

// Consider these functions as part of a shared financial module.
// Each function is independently exported, allowing consumers
// to import only the functionality they require.

export function formatCurrency(
    amount: number,
    currency: string = "USD"
): string {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency,
    }).format(amount);
}

export function calculateCommission(
    amount: number,
    rate: number
): number {
    return amount * rate;
}

export function calculateDiscount(
    amount: number,
    rate: number
): number {
    return amount * rate;
}

// Example usage from another module:
//
// import { formatCurrency } from "./examples";
//
// const formattedAmount = formatCurrency(250);
//
// If the other exported functions are not required by the
// relevant bundle and can be safely eliminated, tree shaking
// may remove them from the generated output.


// ============================================================
// 2. DEPENDENCY GRAPH
// ============================================================

interface Product {
    id: string;
    name: string;
    price: number;
    currency: string;
}

// This function depends on formatCurrency.
// The bundler must preserve the required implementation of
// formatCurrency when getProductLabel is included.

export function getProductLabel(product: Product): string {
    const formattedPrice = formatCurrency(
        product.price,
        product.currency
    );

    return `${product.name} - ${formattedPrice}`;
}

// Conceptual dependency relationship:
//
// getProductLabel
//       |
//       v
// formatCurrency
//       |
//       v
// Intl.NumberFormat
//
// Intl.NumberFormat is a native JavaScript API.
// It does not require an additional third-party package.


// ============================================================
// 3. SIDE EFFECTS
// ============================================================

// Pure function:
// Returns a calculated value without modifying external state.

export function calculateOrderTotal(
    quantity: number,
    unitPrice: number
): number {
    return quantity * unitPrice;
}

// Function with a side effect:
// Produces an observable effect by writing to the console.

export function logOrderEvent(orderId: string): void {
    console.log(`Order processed: ${orderId}`);
}

// Declaring logOrderEvent does not execute its side effect.
// The log is produced only when the function is called.
//
// However, placing this statement at module scope:
//
// console.log("Module initialized");
//
// would cause logging during module evaluation.
// The bundler must account for that behavior when determining
// whether the module can be safely removed.


// ============================================================
// 4. PACKAGE SIDE EFFECT CONFIGURATION
// ============================================================

// Illustrative package.json configuration for a package whose
// modules can be safely skipped when their exports are unused.

export const sideEffectFreePackage = {
    sideEffects: false,
};

// Alternative configuration for a package that contains CSS
// files with important side effects.
//
// These styles must not be accidentally removed simply
// because they do not expose JavaScript exports.

export const packageWithStyles = {
    sideEffects: ["**/*.css"],
};

// These objects represent separate configuration examples.
// They do not modify or configure the current application.


// ============================================================
// 5. BARREL FILES
// ============================================================

// Consider an enterprise design system with these modules:
//
// ui/
// ├── Button.tsx
// ├── Modal.tsx
// ├── DataTable.tsx
// └── index.ts
//
// The index.ts barrel file could expose:
//
// export { Button } from "./Button";
// export { Modal } from "./Modal";
// export { DataTable } from "./DataTable";
//
// Consumers could import:
//
// import { Button } from "./ui";
//
// Alternatively, they could use a supported direct entry:
//
// import { Button } from "./ui/Button";
//
// Large barrel files may require additional dependency
// analysis, even when the final bundle excludes unused
// components.
//
// The actual performance impact depends on the package
// structure, side effects, and bundler optimizations.


// ============================================================
// 6. TYPE-ONLY IMPORTS
// ============================================================

// NextConfig was imported using:
//
// import type { NextConfig } from "next";
//
// It is required exclusively for TypeScript validation.
// It does not create a runtime import of the Next.js package.

interface ShippingAddress {
    street: string;
    city: string;
    country: string;
}

export function formatShippingAddress(
    address: ShippingAddress
): string {
    return `${address.street}, ${address.city}, ${address.country}`;
}

// ShippingAddress is a TypeScript interface.
// It disappears when TypeScript is transformed into JavaScript.


// ============================================================
// 7. OPTIMIZE PACKAGE IMPORTS
// ============================================================

// Illustrative configuration for an enterprise design system
// containing a large number of exported components.
//
// The objective is to make package import analysis more
// efficient when the package structure supports optimization.

export const optimizedImportsConfig: NextConfig = {
    experimental: {
        optimizePackageImports: [
            "@company/design-system",
        ],
    },
};

// The package name is hypothetical.
//
// optimizePackageImports is experimental.
// Turbopack also performs automatic import optimizations,
// so manual configuration may not always be necessary.


// ============================================================
// 8. SERVER EXTERNAL PACKAGES
// ============================================================

// Consider a document processing system that depends on an
// external library containing native Node.js functionality.
//
// Externalizing the package allows Node.js to resolve it
// at runtime instead of applying normal server bundling.

export const externalPackagesConfig: NextConfig = {
    serverExternalPackages: [
        "@company/native-document-processor",
    ],
};

// Externalization does not remove the dependency.
//
// The package and its required runtime resources must still
// be available in the deployment environment.


// ============================================================
// 9. TRANSPILE PACKAGES
// ============================================================

// Consider a monorepo containing multiple applications that
// consume a shared component library.
//
// If explicit transformation is required, transpilePackages
// allows Next.js to process the selected dependency.

export const transpilePackagesConfig: NextConfig = {
    transpilePackages: [
        "@company/shared-ui",
    ],
};

// This can be useful when a package distributes TypeScript
// or JSX source code instead of compiled JavaScript.
//
// Next.js already handles many workspace packages
// automatically, so explicit configuration is not always
// required.


// ============================================================
// 10. ARCHITECTURAL CONFIGURATION EXAMPLE
// ============================================================

// Example of combining different bundling strategies for
// independent packages within an enterprise application.
//
// Each configuration option addresses a different concern.

export const enterpriseConfig: NextConfig = {
    experimental: {
        // Optimize imports from a large component library.
        optimizePackageImports: [
            "@company/design-system",
        ],
    },

    // Explicitly transform a shared application package.
    transpilePackages: [
        "@company/shared-components",
    ],

    // Preserve Node.js runtime compatibility.
    serverExternalPackages: [
        "@company/native-document-processor",
    ],
};

// Important:
//
// A package should not be listed simultaneously in
// transpilePackages and serverExternalPackages.
//
// The first option requests transformation and bundling,
// while the second excludes the package from server bundling.
//
// These options must be selected according to the actual
// architectural requirements of each dependency.
//
// All package names in this section are hypothetical.
// This file does not apply any configuration automatically.