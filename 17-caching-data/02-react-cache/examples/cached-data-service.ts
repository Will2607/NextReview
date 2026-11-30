// Server-side data access for App Router Server Components.
// A filename or comment does not enforce server-only imports.
// In-memory catalog — not a database. No HTTP.
//
// Export one cache() wrapper per operation (function identity).
// Hits are request-scoped in a React server cache context.
// Presentation stays in Server Components; this module loads data.

import { cache } from "react";

export type Product = {
  id: number;
  name: string;
  price: number;
};

const catalog: Product[] = [
  { id: 1, name: "Keyboard", price: 89 },
  { id: 2, name: "Monitor", price: 249 },
  { id: 3, name: "Headset", price: 129 },
];

export async function findProductById(id: number): Promise<Product> {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("Product id must be a positive integer");
  }

  const product = catalog.find((item) => item.id === id);

  if (!product) {
    throw new Error(`Product ${id} was not found`);
  }

  return { ...product };
}

export async function findProducts(): Promise<Product[]> {
  return catalog.map((item) => ({ ...item }));
}

export const getCachedProduct = cache(findProductById);

export const getCachedProducts = cache(findProducts);
