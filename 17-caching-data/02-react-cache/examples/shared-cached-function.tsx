// Isolated Server Components for an existing App Router app.
//
// ProductDetailsPage
//   ├─ ProductHeader → getCachedProduct(1)
//   └─ ProductPrice  → getCachedProduct(1)
//
// Both import the same module-level cache() wrapper.
// Matching calls may share one findProductById run for this request.
// Do not wrap cache() again inside these components.

import { getCachedProduct } from "./cached-data-service";

async function ProductHeader() {
  const product = await getCachedProduct(1);
  return <h1>{product.name}</h1>;
}

async function ProductPrice() {
  const product = await getCachedProduct(1);
  return <p>{product.price}</p>;
}

export default async function ProductDetailsPage() {
  return (
    <article>
      <ProductHeader />
      <ProductPrice />
    </article>
  );
}
