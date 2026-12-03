// Isolated Server Component. In-memory catalog — not a live API.
// wait() is educational I/O latency, not a measured RTT.
// productId and storeId are both known; neither JSON is an input to the other.

type Product = {
  id: number;
  name: string;
  price: number;
};

type Store = {
  id: number;
  name: string;
};

const products: Product[] = [
  { id: 1, name: "Keyboard", price: 89 },
];

const stores: Store[] = [{ id: 7, name: "Downtown" }];

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export async function getProduct(id: number): Promise<Product> {
  await wait(500);
  const product = products.find((item) => item.id === id);
  if (!product) {
    throw new Error(`Unknown product ${id}`);
  }
  return product;
}

export async function getStore(id: number): Promise<Store> {
  await wait(400);
  const store = stores.find((item) => item.id === id);
  if (!store) {
    throw new Error(`Unknown store ${id}`);
  }
  return store;
}

export async function getProductPageData(
  productId: number,
  storeId: number
): Promise<{ product: Product; store: Store }> {
  // Start product I/O now so it overlaps store retrieval (~500 ms, not 900).
  const productPromise = getProduct(productId);

  // Observe rejection early; do not replace the original Promise with success.
  void productPromise.catch(() => undefined);

  const store = await getStore(storeId);
  // Same Promise instance — no second getProduct call.
  const product = await productPromise;

  return { product, store };
}

export default async function BasicPreloadingPage() {
  const { product, store } = await getProductPageData(1, 7);

  return (
    <section>
      <h1>{product.name}</h1>
      <p>Store: {store.name}</p>
    </section>
  );
}
