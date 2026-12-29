
// ============================================================
// PRETTIER IN NEXT.JS
// Next.js 16 - App Router - TypeScript
// ============================================================


// ============================================================
// 1. BASIC PRETTIER CONFIGURATION
// ============================================================

/*
 * Intended file: .prettierrc.json
 *
 * This configuration establishes a shared formatting standard
 * for an existing application.
 *
 * {
 *   "semi": true,
 *   "singleQuote": false,
 *   "tabWidth": 2,
 *   "useTabs": false,
 *   "printWidth": 80,
 *   "trailingComma": "all",
 *   "bracketSpacing": true,
 *   "arrowParens": "always",
 *   "endOfLine": "lf"
 * }
 *
 * These preferences affect source-code presentation.
 * They do not define application behaviour.
 *
 * This example is not an active project configuration.
 */


// ============================================================
// 2. FORMATTING A PAYMENT OBJECT
// ============================================================

/*
 * The following string contains valid TypeScript source
 * with inconsistent spacing and formatting.
 *
 * It is stored as a string to preserve the original
 * representation without introducing unformatted
 * executable declarations.
 */

const unformattedPaymentSource = `
const payment={id:'PAY-1001',currency:'USD',amount:15000,status:'approved'}
`;

/*
 * The following object illustrates a consistent formatting
 * representation for the same business information.
 *
 * Formatting changes do not modify the payment values.
 */

const payment = {
  id: "PAY-1001",
  currency: "USD",
  amount: 15000,
  status: "approved",
};


// ============================================================
// 3. FORMATTING FUNCTION DECLARATIONS
// ============================================================

/*
 * Business scenario: digital banking.
 *
 * Consistent indentation and line wrapping make function
 * responsibilities easier to understand.
 */

const unformattedTransferSource = `
function createTransfer(originAccount:string,destinationAccount:string,amount:number){return {originAccount,destinationAccount,amount}}
`;

/*
 * The following implementation represents the corresponding
 * function with consistent TypeScript formatting.
 */

function createTransfer(
  originAccount: string,
  destinationAccount: string,
  amount: number,
) {
  return {
    originAccount,
    destinationAccount,
    amount,
  };
}

const transfer = createTransfer(
  "ACC-1001",
  "ACC-2002",
  25000,
);


// ============================================================
// 4. FORMATTING ARRAYS AND OBJECTS
// ============================================================

/*
 * Business scenario: airline reservation management.
 *
 * Multiline formatting makes complex data structures
 * easier to inspect and maintain.
 */

interface Flight {
  id: string;
  origin: string;
  destination: string;
  availableSeats: number;
}

const flights: Flight[] = [
  {
    id: "FL-1001",
    origin: "Lima",
    destination: "London",
    availableSeats: 24,
  },
  {
    id: "FL-1002",
    origin: "Madrid",
    destination: "Paris",
    availableSeats: 12,
  },
  {
    id: "FL-1003",
    origin: "Zurich",
    destination: "Rome",
    availableSeats: 0,
  },
];

/*
 * Trailing commas can reduce unnecessary Git differences
 * when new elements or properties are introduced.
 */

const availableFlights = flights.filter(
  (flight) => flight.availableSeats > 0,
);


// ============================================================
// 5. FORMATTING DOES NOT CHANGE BUSINESS LOGIC
// ============================================================

/*
 * Business scenario: e-commerce.
 *
 * Both functions below calculate the same result.
 *
 * Formatting influences readability, but the calculation
 * remains the responsibility of the application logic.
 */

interface OrderItem {
  priceInMinorUnits: number;
  quantity: number;
}

function calculateSubtotal(item: OrderItem): number {
  return item.priceInMinorUnits * item.quantity;
}

function calculateOrderTotal(items: OrderItem[]): number {
  return items.reduce(
    (total, item) => total + calculateSubtotal(item),
    0,
  );
}

const orderItems: OrderItem[] = [
  {
    priceInMinorUnits: 15000,
    quantity: 2,
  },
  {
    priceInMinorUnits: 5000,
    quantity: 1,
  },
];

const orderTotal = calculateOrderTotal(orderItems);

// Expected result: 35000 minor currency units.


// ============================================================
// 6. CONFIGURATION OVERRIDES
// ============================================================

/*
 * Intended file: .prettierrc.json
 *
 * The default configuration applies to supported files.
 *
 * The Markdown override introduces a different prose
 * formatting policy for documentation.
 *
 * {
 *   "semi": true,
 *   "singleQuote": false,
 *   "printWidth": 80,
 *   "tabWidth": 2,
 *
 *   "overrides": [
 *     {
 *       "files": ["*.md"],
 *       "options": {
 *         "printWidth": 100,
 *         "proseWrap": "always"
 *       }
 *     }
 *   ]
 * }
 *
 * This allows documentation and application source code
 * to follow different formatting requirements when needed.
 */


// ============================================================
// 7. IGNORING GENERATED FILES
// ============================================================

/*
 * Intended file: .prettierignore
 *
 * The following paths represent files and directories that
 * may be generated or maintained by other development tools.
 *
 * .next/
 * out/
 * build/
 * coverage/
 * next-env.d.ts
 *
 * Generated files generally should not be reformatted
 * manually because the generating tool controls their content.
 */


// ============================================================
// 8. IGNORING A SPECIFIC CODE STRUCTURE
// ============================================================

/*
 * Business scenario: aircraft seating configuration.
 *
 * Sometimes a deliberate visual arrangement helps
 * communicate the relationship between values.
 *
 * The prettier-ignore directive applies to the next
 * Abstract Syntax Tree node in JavaScript or TypeScript.
 *
 * // prettier-ignore
 * const seatRows = [
 *   ["1A", "1B", "1C", "1D", "1E", "1F"],
 *   ["2A", "2B", "2C", "2D", "2E", "2F"],
 *   ["3A", "3B", "3C", "3D", "3E", "3F"],
 * ];
 *
 * Such exceptions should only be introduced when
 * maintaining the visual structure provides real value.
 */


// ============================================================
// 9. PRETTIER AND ESLINT INTEGRATION
// ============================================================

/*
 * Intended file: eslint.config.mjs
 *
 * Next.js 16 uses ESLint directly with Flat Config.
 *
 * The eslint-config-prettier package disables supported
 * linting rules that may conflict with Prettier.
 *
 * import { defineConfig } from "eslint/config";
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
 *     },
 *   },
 *
 *   // Disable conflicting formatting-related rules
 *   // after the configurations they may need to override.
 *   prettierCompatibility,
 * ]);
 *
 * This configuration does not execute Prettier.
 * Formatting must be performed separately.
 */


// ============================================================
// 10. PROGRAMMATIC PRETTIER API
// ============================================================

/*
 * This example requires Prettier to be installed in an
 * existing application or development tool.
 *
 * Prettier 3 exposes asynchronous public formatting APIs.
 *
 * import * as prettier from "prettier";
 *
 * async function formatTypeScript(
 *   source: string
 * ): Promise<string> {
 *   return prettier.format(source, {
 *     parser: "typescript",
 *     semi: true,
 *     singleQuote: false,
 *     trailingComma: "all",
 *     tabWidth: 2,
 *   });
 * }
 *
 * The parser option identifies the syntax used by the
 * provided source code.
 *
 * The function returns formatted source as a string.
 * It does not write the result to a file automatically.
 *
 * This example is illustrative and does not require
 * installing Prettier in the learning collection.
 */


// ============================================================
// 11. MODULE EXPORTS
// ============================================================

export {
  unformattedPaymentSource,
  unformattedTransferSource,
  payment,
  createTransfer,
  transfer,
  flights,
  availableFlights,
  calculateSubtotal,
  calculateOrderTotal,
  orderTotal,
};

export type {
  Flight,
  OrderItem,
};
