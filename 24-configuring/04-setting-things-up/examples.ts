
// ============================================================
// SETTING THINGS UP IN NEXT.JS
// Next.js 16 - React 19 - TypeScript - App Router
// ============================================================


// ============================================================
// 1. NEXT.JS CONFIGURATION
// ============================================================

/*
 * Intended file: next.config.ts
 *
 * Framework configuration defines technical behaviour.
 * Business rules should remain inside application modules.
 *
 * import type { NextConfig } from "next";
 *
 * const nextConfig: NextConfig = {
 *   typedRoutes: true,
 *
 *   typescript: {
 *     ignoreBuildErrors: false,
 *   },
 * };
 *
 * export default nextConfig;
 *
 * typedRoutes enables statically typed navigation.
 *
 * Setting ignoreBuildErrors to false preserves the default
 * production type-checking protection.
 *
 * This is an illustrative configuration, not a replacement
 * for an existing next.config.ts file.
 */


// ============================================================
// 2. TYPESCRIPT CONFIGURATION
// ============================================================

/*
 * Intended file: tsconfig.json
 *
 * The following fragment illustrates selected compiler
 * options for an application using a src directory.
 *
 * {
 *   "compilerOptions": {
 *     "strict": true,
 *     "noEmit": true,
 *     "incremental": true,
 *
 *     "paths": {
 *       "@/*": ["./src/*"]
 *     },
 *
 *     "plugins": [
 *       {
 *         "name": "next"
 *       }
 *     ]
 *   }
 * }
 *
 * strict enables stricter type analysis.
 *
 * noEmit prevents TypeScript from generating application
 * JavaScript files.
 *
 * incremental enables the reuse of type-checking information.
 *
 * paths defines the application import alias.
 *
 * The Next.js plugin provides framework-aware editor support.
 *
 * This is a partial configuration example.
 * Existing compiler options and generated declaration includes
 * must be preserved when configuring a real application.
 */


// ============================================================
// 3. APPLICATION MODULE ALIASES
// ============================================================

/*
 * Assume the following application structure:
 *
 * src/
 *   app/
 *     checkout/
 *       page.tsx
 *   features/
 *     payments/
 *       services/
 *         payment-fees.ts
 *   shared/
 *     utilities/
 *       currency.ts
 *
 * With the @/ alias mapped to src, modules can be imported
 * using their application-level paths.
 *
 * Intended file: src/app/checkout/page.tsx
 *
 * import { calculatePaymentFee }
 *   from "@/features/payments/services/payment-fees";
 *
 * import { formatCurrency }
 *   from "@/shared/utilities/currency";
 *
 * Aliases improve readability but do not enforce
 * architectural dependency boundaries by themselves.
 */


// ============================================================
// 4. ESLINT AND PRETTIER INTEGRATION
// ============================================================

/*
 * Intended file: eslint.config.mjs
 *
 * This configuration combines framework-aware linting,
 * TypeScript-specific rules, and Prettier compatibility.
 *
 * import { defineConfig, globalIgnores } from "eslint/config";
 * import nextVitals from "eslint-config-next/core-web-vitals";
 * import nextTypeScript from "eslint-config-next/typescript";
 * import prettierCompatibility from "eslint-config-prettier/flat";
 *
 * export default defineConfig([
 *   ...nextVitals,
 *   ...nextTypeScript,
 *
 *   {
 *     rules: {
 *       "prefer-const": "error",
 *       "eqeqeq": "error",
 *       "@typescript-eslint/no-unused-vars": "error",
 *     },
 *   },
 *
 *   prettierCompatibility,
 *
 *   globalIgnores(["coverage/"]),
 * ]);
 *
 * The Next.js configurations establish the initial rules.
 *
 * Project-specific rules introduce additional quality
 * requirements.
 *
 * Prettier compatibility disables supported formatting
 * rules that could conflict with the formatter.
 */


// ============================================================
// 5. SHARED FORMATTING POLICY
// ============================================================

/*
 * Intended file: .prettierrc.json
 *
 * {
 *   "semi": true,
 *   "singleQuote": false,
 *   "tabWidth": 2,
 *   "printWidth": 80,
 *   "trailingComma": "all",
 *   "endOfLine": "lf"
 * }
 *
 * A shared configuration ensures that developers use
 * consistent formatting preferences regardless of their
 * individual editor settings.
 *
 * These values are illustrative project-level decisions,
 * not mandatory Next.js requirements.
 */


// ============================================================
// 6. PROJECT SCRIPTS
// ============================================================

/*
 * Intended file: package.json
 *
 * The following fragment demonstrates how the development
 * toolchain can expose standardized operations.
 *
 * {
 *   "scripts": {
 *     "dev": "next dev",
 *     "build": "next build",
 *     "start": "next start",
 *     "lint": "eslint .",
 *     "lint:fix": "eslint . --fix",
 *     "typecheck": "next typegen && tsc --noEmit",
 *     "format": "prettier . --write",
 *     "format:check": "prettier . --check",
 *     "check": "npm run format:check && npm run lint && npm run typecheck"
 *   }
 * }
 *
 * The check script combines formatting validation,
 * static code analysis, and TypeScript validation.
 *
 * The && operator prevents the next task from running
 * if the preceding task fails.
 *
 * next typegen generates framework declarations before
 * TypeScript analyzes the application.
 *
 * The lint:fix and format scripts can modify source files.
 *
 * These scripts are intended for an existing Next.js
 * application with the necessary dependencies installed.
 *
 * Do not replace the existing package.json file with
 * this illustrative fragment.
 */


// ============================================================
// 7. EDITOR INTEGRATION
// ============================================================

/*
 * Intended file: .vscode/settings.json
 *
 * {
 *   "editor.formatOnSave": true,
 *   "editor.defaultFormatter": "esbenp.prettier-vscode",
 *   "typescript.tsdk": "node_modules/typescript/lib"
 * }
 *
 * formatOnSave enables supported file formatting when saving.
 *
 * defaultFormatter selects the Prettier extension when
 * that extension is available in the editor.
 *
 * typescript.tsdk identifies the workspace TypeScript SDK.
 *
 * The workspace TypeScript version should also be selected
 * in the editor to use the project's configured tooling.
 *
 * Existing editor settings should be preserved.
 */


// ============================================================
// 8. FORMATTING EXCLUSIONS
// ============================================================

/*
 * Intended file: .prettierignore
 *
 * .next/
 * out/
 * coverage/
 * next-env.d.ts
 *
 * These patterns prevent Prettier from unnecessarily
 * processing generated framework and tooling files.
 *
 * The complete ignore configuration depends on the
 * application's actual directory structure.
 */


// ============================================================
// 9. INTEGRATED BUSINESS MODULE
// ============================================================

/*
 * Business scenario: a digital payment platform.
 *
 * This example demonstrates how a business module benefits
 * from the combined development toolchain.
 *
 * TypeScript:
 *   Defines and validates payment contracts.
 *
 * ESLint:
 *   Helps enforce selected implementation conventions.
 *
 * Prettier:
 *   Standardizes source-code presentation.
 *
 * None of these tools automatically validates the business
 * correctness of the fee policy.
 */

type PaymentMethod =
  | "credit-card"
  | "debit-card"
  | "bank-transfer";

interface PaymentRequest {
  id: string;
  method: PaymentMethod;
  amountInMinorUnits: number;
}

interface PaymentSummary {
  paymentId: string;
  amountInMinorUnits: number;
  feeInMinorUnits: number;
  totalInMinorUnits: number;
}

/*
 * Illustrative fee rates expressed in basis points.
 *
 * A value of 250 basis points represents 2.5%.
 *
 * These values are fictional and do not represent
 * commercial payment provider pricing.
 */

const paymentFeeRates: Record<PaymentMethod, number> = {
  "credit-card": 250,
  "debit-card": 100,
  "bank-transfer": 0,
};

/*
 * Calculates the payment processing fee.
 *
 * The function is independent of Next.js configuration,
 * React components, network requests, and presentation.
 *
 * TypeScript validates the function's contract.
 * Runtime validation handles invalid monetary values.
 */

function calculatePaymentFee(
  payment: PaymentRequest,
): number {
  if (
    !Number.isSafeInteger(payment.amountInMinorUnits) ||
    payment.amountInMinorUnits <= 0
  ) {
    throw new Error("Invalid payment amount.");
  }

  const feeRate = paymentFeeRates[payment.method];

  // The fee is rounded to the nearest minor currency unit.
  return Math.round(
    payment.amountInMinorUnits * (feeRate / 10000),
  );
}

/*
 * Creates a presentation-ready payment summary without
 * introducing framework dependencies into the business logic.
 */

function createPaymentSummary(
  payment: PaymentRequest,
): PaymentSummary {
  const feeInMinorUnits = calculatePaymentFee(payment);
  const totalInMinorUnits =
    payment.amountInMinorUnits + feeInMinorUnits;

  if (!Number.isSafeInteger(totalInMinorUnits)) {
    throw new Error("Payment total exceeds the supported range.");
  }

  return {
    paymentId: payment.id,
    amountInMinorUnits: payment.amountInMinorUnits,
    feeInMinorUnits,
    totalInMinorUnits,
  };
}


// ============================================================
// 10. CONSUMING THE BUSINESS MODULE
// ============================================================

const paymentRequest: PaymentRequest = {
  id: "PAY-1001",
  method: "credit-card",
  amountInMinorUnits: 20000,
};

const paymentSummary = createPaymentSummary(paymentRequest);

/*
 * Expected result:
 *
 * {
 *   paymentId: "PAY-1001",
 *   amountInMinorUnits: 20000,
 *   feeInMinorUnits: 500,
 *   totalInMinorUnits: 20500
 * }
 *
 * In a Next.js application, this summary could be consumed
 * by an authenticated server-side service or a component.
 *
 * The payment calculation remains independent of the
 * framework configuration and presentation layer.
 */


// ============================================================
// 11. MODULE EXPORTS
// ============================================================

export {
  paymentFeeRates,
  calculatePaymentFee,
  createPaymentSummary,
  paymentRequest,
  paymentSummary,
};

export type {
  PaymentMethod,
  PaymentRequest,
  PaymentSummary,
};
