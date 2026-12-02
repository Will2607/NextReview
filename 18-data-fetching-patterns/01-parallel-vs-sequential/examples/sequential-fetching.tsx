// Isolated Server Component. In-memory stores — not a live API.
// wait() is educational I/O latency, not a network measurement.
// Orders are keyed by customerId, so email lookup must finish first.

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
  { id: 10, name: "Ada Lovelace", email: "customer@example.com" },
];

const orders: Order[] = [
  { id: 501, customerId: 10, total: 89 },
  { id: 502, customerId: 10, total: 249 },
];

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export async function getCustomerByEmail(
  email: string
): Promise<Customer> {
  await wait(400);
  const customer = customers.find((item) => item.email === email);

  if (!customer) {
    throw new Error(`No customer for email ${email}`);
  }

  return customer;
}

export async function getOrdersByCustomerId(
  customerId: number
): Promise<Order[]> {
  await wait(300);
  // Empty [] would mean no rows, not a missing customer.
  return orders.filter((order) => order.customerId === customerId);
}

export async function getCustomerWithOrders(email: string): Promise<{
  customer: Customer;
  orders: Order[];
}> {
  // Must finish first: the order function has no email parameter.
  const customer = await getCustomerByEmail(email);

  // Starts only after customer.id exists — genuine data dependency.
  // Illustrative total ~400 + 300 = 700 ms of simulated I/O.
  const relatedOrders = await getOrdersByCustomerId(customer.id);

  return { customer, orders: relatedOrders };
}

export default async function SequentialFetchingPage() {
  const { customer, orders: relatedOrders } =
    await getCustomerWithOrders("customer@example.com");

  return (
    <section>
      <h1>{customer.name}</h1>
      <p>{relatedOrders.length} order(s)</p>
    </section>
  );
}
