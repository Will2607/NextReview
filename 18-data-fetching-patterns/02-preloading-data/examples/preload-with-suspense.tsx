// Isolated Server Components. In-memory product — not a live API.
// wait() is educational I/O. Streaming/Suspense must be checked in Next.js,
// not with tsx. Parent starts I/O; child awaits the same Promise.

import { Suspense } from "react";

type Product = {
  id: number;
  name: string;
  price: number;
};

const catalog: Product[] = [{ id: 1, name: "Keyboard", price: 89 }];

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export async function getProduct(id: number): Promise<Product> {
  await wait(1200);
  const product = catalog.find((item) => item.id === id);
  if (!product) {
    throw new Error(`Unknown product ${id}`);
  }
  return product;
}

async function ProductDetails({
  productPromise,
}: {
  productPromise: Promise<Product>;
}) {
  // Await the Promise the parent already started — no second getProduct.
  const product = await productPromise;
  return (
    <p>
      {product.name} — {product.price}
    </p>
  );
}

export default async function ProductPage() {
  const productPromise = getProduct(1);
  void productPromise.catch(() => undefined);

  // Do not await productPromise here: that would delay the Suspense boundary.
  return (
    <section>
      <h1>Catalog</h1>
      <Suspense fallback={<p>Loading product...</p>}>
        <ProductDetails productPromise={productPromise} />
      </Suspense>
    </section>
  );
}
