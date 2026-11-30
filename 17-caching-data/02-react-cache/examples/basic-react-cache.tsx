// Isolated async Server Component for an existing App Router app.
// In-memory catalog — not a database. No HTTP.
//
// Matching getCachedProduct(1) calls may reuse findProductById.
// getCachedProduct(2) is a different Object.is argument.
// console.log counts original executions, not wrapper invocations.
// That reuse requires a React server-render cache context.
// Do not treat comments as observed log counts.

import { cache } from "react";

type Product = {
  id: number;
  name: string;
  price: number;
};

const catalog: Product[] = [
  { id: 1, name: "Keyboard", price: 89 },
  { id: 2, name: "Monitor", price: 249 },
];

async function findProductById(id: number): Promise<Product> {
  console.log(`findProductById(${id})`);

  const product = catalog.find((item) => item.id === id);

  if (!product) {
    throw new Error(`Product ${id} was not found`);
  }

  return { ...product };
}

const getCachedProduct = cache(findProductById);

export default async function BasicReactCache() {
  const first = await getCachedProduct(1);
  const again = await getCachedProduct(1);
  const other = await getCachedProduct(2);

  return (
    <ul>
      <li>{first.name}</li>
      <li>{again.name}</li>
      <li>{other.name}</li>
    </ul>
  );
}
