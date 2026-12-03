// Isolated Server Components. In-memory product — not a database.
// wait() is educational I/O. React cache() reuse needs an RSC render.
// Node/tsx will not prove memoization. server-only is not installed here;
// in a real Next.js data module, add: import "server-only";

import { cache } from "react";

type Product = {
  id: number;
  name: string;
  price: number;
};

type StoreHours = {
  open: string;
};

const catalog: Product[] = [{ id: 1, name: "Keyboard", price: 89 }];

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function findProductById(id: number): Promise<Product> {
  await wait(800);
  console.log(`[Data source] Retrieving product: ${id}`);
  const product = catalog.find((item) => item.id === id);
  if (!product) {
    throw new Error(`Unknown product ${id}`);
  }
  return product;
}

// One module-level wrapper — parent preload and child consume share this table.
export const getProduct = cache(findProductById);

export function preloadProduct(id: number): void {
  const pendingProduct = getProduct(id);
  // Observe early rejection. Do not return a fake product; cache stays rejected.
  void pendingProduct.catch(() => undefined);
}

export async function getStoreHours(): Promise<StoreHours> {
  await wait(300);
  return { open: "09:00" };
}

async function ProductDetails({ id }: { id: number }) {
  // Same cached getProduct + same id → reuse pending/resolved work in this render.
  const product = await getProduct(id);
  return (
    <p>
      {product.name} — {product.price}
    </p>
  );
}

export default async function ProductPage() {
  preloadProduct(1);
  const hours = await getStoreHours();

  return (
    <section>
      <p>Opens {hours.open}</p>
      <ProductDetails id={1} />
    </section>
  );
}
