// Server Component → async function → in-memory source.
// The array stands in for a database/ORM. Nothing is connected.

type Product = {
  id: number;
  name: string;
  price: number;
};

const catalog: Product[] = [
  { id: 1, name: "Keyboard", price: 89 },
  { id: 2, name: "Monitor", price: 249 },
  { id: 3, name: "Headset", price: 129 },
];

async function getProducts(): Promise<Product[]> {
  return catalog;
}

export default async function ServerDataAccess() {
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
