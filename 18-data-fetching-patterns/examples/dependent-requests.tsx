// Isolated Server Component. In-memory stores — not a real API.
// Orders are keyed by customerId, so email lookup must finish first.
// Do not use Promise.all: the second call has no id until the first returns.

type Customer = {
  id: number;
  name: string;
  email: string;
};

type Order = {
  id: number;
  customerId: number;
  total: number;
};

const customers: Customer[] = [
  { id: 10, name: "Ada Lovelace", email: "ada@example.com" },
];

const orders: Order[] = [
  { id: 501, customerId: 10, total: 89 },
  { id: 502, customerId: 10, total: 249 },
];

export async function getCustomerByEmail(
  email: string
): Promise<Customer> {
  const customer = customers.find((item) => item.email === email);

  if (!customer) {
    throw new Error(`No customer for email ${email}`);
  }

  return customer;
}

export async function getOrdersByCustomerId(
  customerId: number
): Promise<Order[]> {
  // [] is a successful empty history, not a lookup failure.
  return orders.filter((order) => order.customerId === customerId);
}

export async function getCustomerWithOrders(email: string): Promise<{
  customer: Customer;
  orders: Order[];
}> {
  // Email is the only input we have. The order store does not accept email.
  const customer = await getCustomerByEmail(email);

  // customer.id is produced by the previous call — a genuine data dependency.
  const customerOrders = await getOrdersByCustomerId(customer.id);

  return { customer, orders: customerOrders };
}

export default async function CustomerOrdersPage() {
  const { customer, orders: customerOrders } =
    await getCustomerWithOrders("ada@example.com");

  return (
    <section>
      <h1>{customer.name}</h1>
      <p>{customerOrders.length} order(s)</p>
    </section>
  );
}
