// Isolated Server Component for an existing App Router app.
// catalog is an in-memory stand-in for a database. Nothing is connected.

type Product = {
  id: number;
  name: string;
  price: number;
};

const catalog: Product[] = [
  { id: 1, name: "Keyboard", price: 89 },
  { id: 2, name: "Monitor", price: 249 },
];

// Data access: load and return typed products. No JSX.
// async so the signature matches a real I/O-backed source later.
export async function getProducts(): Promise<Product[]> {
  return catalog;
}

// Presentation: ask for products, then render. It does not know
// whether getProducts reads memory, SQL, or an HTTP API.
export default async function ProductsPage() {
  // await pauses this Server Component until getProducts settles.
  // The runtime can then include the list in the rendered HTML.
  const products = await getProducts();

  return (
    <main>
      <h1>Catalog</h1>
      <ul>
        {products.map((product) => (
          <li key={product.id}>
            {product.name} — {product.price}
          </li>
        ))}
      </ul>
    </main>
  );
}
