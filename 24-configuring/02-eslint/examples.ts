
// ============================================================
// ESLINT IN NEXT.JS
// Next.js 16 - App Router - TypeScript
// ============================================================


// ============================================================
// 1. ESLINT FLAT CONFIG
// ============================================================

/*
 * Intended file: eslint.config.mjs
 *
 * This example combines the official Next.js configurations
 * with additional project-specific rules.
 *
 * It is an integration reference, not an active configuration
 * for this standalone learning collection.
 *
 * import { defineConfig, globalIgnores } from "eslint/config";
 * import nextVitals from "eslint-config-next/core-web-vitals";
 * import nextTypeScript from "eslint-config-next/typescript";
 *
 * export default defineConfig([
 *   ...nextVitals,
 *   ...nextTypeScript,
 *
 *   {
 *     files: ["src/**/*.ts", "src/**/*.tsx"],
 *
 *     rules: {
 *       "prefer-const": "error",
 *       "eqeqeq": "error",
 *       "no-console": "warn",
 *       "@typescript-eslint/no-unused-vars": "error",
 *     },
 *   },
 *
 *   globalIgnores(["coverage/"]),
 * ]);
 *
 * The Next.js presets establish the baseline configuration.
 * The following configuration object adds project-specific rules.
 */


// ============================================================
// 2. PREFER-CONST RULE
// ============================================================

/*
 * Rule: prefer-const
 *
 * Variables that are never reassigned should normally be
 * declared with const.
 *
 * This communicates that the variable binding is not
 * expected to change during execution.
 */

interface OrderItem {
  productId: string;
  unitPriceInMinorUnits: number;
  quantity: number;
}

function calculateOrderTotal(
  items: OrderItem[]
): number {
  // This variable is reassigned while accumulating the total.
  // Therefore, let is appropriate.
  let total = 0;

  for (const item of items) {
    // This value is calculated once per iteration.
    const subtotal =
      item.unitPriceInMinorUnits * item.quantity;

    total += subtotal;
  }

  return total;
}

const orderItems: OrderItem[] = [
  {
    productId: "PRD-001",
    unitPriceInMinorUnits: 15000,
    quantity: 2,
  },
  {
    productId: "PRD-002",
    unitPriceInMinorUnits: 5000,
    quantity: 1,
  },
];

const orderTotal = calculateOrderTotal(orderItems);

// Expected result: 35000 minor currency units.


// ============================================================
// 3. STRICT EQUALITY
// ============================================================

/*
 * Rule: eqeqeq
 *
 * Strict equality avoids implicit type coercion when comparing
 * values.
 *
 * This is especially important when evaluating payment
 * statuses, identifiers, and authorization-related conditions.
 */

type PaymentStatus =
  | "pending"
  | "approved"
  | "declined";

interface Payment {
  id: string;
  status: PaymentStatus;
}

function isPaymentApproved(payment: Payment): boolean {
  return payment.status === "approved";
}

const payment: Payment = {
  id: "PAY-1001",
  status: "approved",
};

const paymentApproved = isPaymentApproved(payment);

// Expected result: true.


// ============================================================
// 4. UNUSED VARIABLES
// ============================================================

/*
 * Rule: @typescript-eslint/no-unused-vars
 *
 * Unused declarations can indicate incomplete implementations,
 * unnecessary calculations, or obsolete application logic.
 *
 * Developers should retain only the values that contribute
 * to the function's responsibility.
 */

interface Shipment {
  id: string;
  origin: string;
  destination: string;
}

function createShipmentDescription(
  shipment: Shipment
): string {
  const { id, origin, destination } = shipment;

  // Every extracted property contributes to the result.
  return `Shipment ${id}: ${origin} to ${destination}`;
}

const shipmentDescription = createShipmentDescription({
  id: "SHP-1001",
  origin: "London",
  destination: "Paris",
});


// ============================================================
// 5. REACT RULES OF HOOKS
// ============================================================

/*
 * Rule: react-hooks/rules-of-hooks
 *
 * Intended file: a Client Component hook module.
 *
 * "use client";
 *
 * import { useState } from "react";
 *
 * export function useSeatSelection() {
 *   // The Hook is declared at the top level on every render.
 *   const [selectedSeat, setSelectedSeat] =
 *     useState<string | null>(null);
 *
 *   function selectSeat(seat: string) {
 *     setSelectedSeat(seat);
 *   }
 *
 *   function clearSelection() {
 *     setSelectedSeat(null);
 *   }
 *
 *   return {
 *     selectedSeat,
 *     selectSeat,
 *     clearSelection,
 *   };
 * }
 *
 * Calling useState conditionally would violate the execution
 * requirements of stateful React Hooks.
 *
 * The ESLint rule helps identify such patterns.
 */


// ============================================================
// 6. REACT HOOK DEPENDENCIES
// ============================================================

/*
 * Rule: react-hooks/exhaustive-deps
 *
 * Intended file: a Client Component hook module.
 *
 * A logistics dashboard subscribes to updates for the
 * currently selected shipment.
 *
 * "use client";
 *
 * import { useEffect } from "react";
 *
 * interface ShipmentSubscription {
 *   subscribe: (shipmentId: string) => () => void;
 * }
 *
 * export function useShipmentSubscription(
 *   shipmentId: string,
 *   subscription: ShipmentSubscription
 * ) {
 *   useEffect(() => {
 *     // Subscribe to the current shipment.
 *     const unsubscribe = subscription.subscribe(shipmentId);
 *
 *     // Release the previous subscription when dependencies
 *     // change or the component is unmounted.
 *     return unsubscribe;
 *
 *   }, [shipmentId, subscription]);
 * }
 *
 * Both external values used by the effect are declared as
 * dependencies.
 *
 * The subscription object should have a stable identity when
 * unnecessary resubscriptions need to be avoided.
 */


// ============================================================
// 7. NEXT.JS IMAGE OPTIMIZATION RULE
// ============================================================

/*
 * Rule: @next/next/no-img-element
 *
 * Intended file: a product-image.tsx component.
 *
 * import Image from "next/image";
 *
 * interface ProductImageProps {
 *   name: string;
 *   imageUrl: string;
 * }
 *
 * export function ProductImage({
 *   name,
 *   imageUrl,
 * }: ProductImageProps) {
 *   return (
 *     <Image
 *       src={imageUrl}
 *       alt={name}
 *       width={640}
 *       height={480}
 *     />
 *   );
 * }
 *
 * This example assumes that imageUrl references a valid local
 * image or an appropriately configured remote image source.
 *
 * The Next.js Image component provides optimization features
 * intended to improve image-loading behaviour.
 *
 * ESLint can identify certain uses of ordinary HTML image
 * elements, but it cannot measure actual loading performance.
 */


// ============================================================
// 8. NEXT.JS INTERNAL NAVIGATION
// ============================================================

/*
 * Rule: @next/next/no-html-link-for-pages
 *
 * Intended file: an account-navigation.tsx component.
 *
 * import Link from "next/link";
 *
 * export function AccountNavigation() {
 *   return (
 *     <nav aria-label="Account navigation">
 *       <Link href="/accounts">Accounts</Link>
 *       <Link href="/transactions">Transactions</Link>
 *     </nav>
 *   );
 * }
 *
 * Link supports framework-aware client-side navigation.
 *
 * This example assumes that the corresponding routes exist
 * inside the application's App Router structure.
 */


// ============================================================
// 9. TYPE-AWARE PROMISE ANALYSIS
// ============================================================

/*
 * Rule: @typescript-eslint/no-floating-promises
 *
 * This rule requires type-aware ESLint configuration.
 * It is not automatically enabled by the standard Next.js
 * TypeScript preset.
 *
 * In a reservation system, ignoring the promise returned
 * by a notification operation could leave its failure
 * unhandled.
 */

interface Reservation {
  id: string;
  customerEmail: string;
}

interface NotificationResult {
  reservationId: string;
  delivered: boolean;
}

async function sendReservationNotification(
  reservation: Reservation
): Promise<NotificationResult> {
  // Simulates a notification provider without performing
  // an external network request.
  return {
    reservationId: reservation.id,
    delivered: true,
  };
}

async function confirmReservation(
  reservation: Reservation
): Promise<NotificationResult> {
  // Awaiting the promise preserves the intended execution
  // sequence and propagates a rejection to the caller.
  const result = await sendReservationNotification(
    reservation
  );

  return result;
}


// ============================================================
// 10. ARCHITECTURAL RULES
// ============================================================

/*
 * Rule: no-restricted-imports
 *
 * Intended file: eslint.config.mjs
 *
 * Assume the application uses the @/ alias for imports
 * originating from its src directory.
 *
 * The following configuration object prevents shared
 * modules from depending directly on feature modules
 * through that alias.
 *
 * {
 *   files: ["src/shared/**/*.ts", "src/shared/**/*.tsx"],
 *
 *   rules: {
 *     "no-restricted-imports": [
 *       "error",
 *       {
 *         patterns: [
 *           {
 *             group: ["@/features/**"],
 *             message:
 *               "Shared modules must not depend on features.",
 *           },
 *         ],
 *       },
 *     ],
 *   },
 * }
 *
 * Intended dependency direction:
 *
 *   Feature Modules
 *          |
 *          v
 *   Shared Modules
 *
 * This restriction supports architectural separation.
 *
 * Additional restrictions may be necessary to cover
 * relative imports and other dependency mechanisms.
 */


// ============================================================
// 11. ESLINT COMMAND-LINE REFERENCE
// ============================================================

/*
 * These commands apply to an existing Next.js application
 * with ESLint already installed and configured.
 *
 * Analyze the project:
 *
 *   npx eslint .
 *
 * Analyze a specific source directory:
 *
 *   npx eslint src/
 *
 * Apply available automatic fixes:
 *
 *   npx eslint . --fix
 *
 * Reject every reported warning:
 *
 *   npx eslint . --max-warnings 0
 *
 * Display the effective configuration for a file:
 *
 *   npx eslint --print-config src/app/page.tsx
 *
 * The --fix option modifies source files.
 *
 * None of these commands need to be executed for this
 * standalone collection.
 */


// ============================================================
// 12. MODULE EXPORTS
// ============================================================

export {
  calculateOrderTotal,
  orderTotal,
  isPaymentApproved,
  paymentApproved,
  createShipmentDescription,
  shipmentDescription,
  sendReservationNotification,
  confirmReservation,
};

export type {
  OrderItem,
  PaymentStatus,
  Payment,
  Shipment,
  Reservation,
  NotificationResult,
};
