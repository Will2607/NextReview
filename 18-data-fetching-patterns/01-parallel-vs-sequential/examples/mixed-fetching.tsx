// Isolated Server Component. In-memory airline booking — not a PNR system.
// wait() is educational I/O latency. Booking must resolve before follow-ups
// because passengers, customer, and services need ids from that record.

type Booking = {
  id: number;
  reference: string;
  customerId: number;
};

type Passenger = {
  id: number;
  bookingId: number;
  name: string;
};

type Customer = {
  id: number;
  name: string;
};

type Service = {
  id: number;
  bookingId: number;
  label: string;
};

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export async function getBooking(reference: string): Promise<Booking> {
  await wait(400);
  if (reference !== "AE1234") {
    throw new Error(`Unknown booking ${reference}`);
  }
  return { id: 88, reference, customerId: 10 };
}

export async function getPassengers(bookingId: number): Promise<Passenger[]> {
  await wait(300);
  return [{ id: 1, bookingId, name: "Ada Lovelace" }];
}

export async function getCustomer(customerId: number): Promise<Customer> {
  await wait(200);
  return { id: customerId, name: "Ada Lovelace" };
}

export async function getServices(bookingId: number): Promise<Service[]> {
  await wait(500);
  return [{ id: 9, bookingId, label: "Extra bag" }];
}

export async function getBookingDetails(reference: string): Promise<{
  booking: Booking;
  passengers: Passenger[];
  customer: Customer;
  services: Service[];
}> {
  // Sequential: follow-ups have no ids until this payload exists.
  const booking = await getBooking(reference);

  // Overlap: passengers, customer, and services do not need each other.
  // Illustrative total ~400 + max(300, 200, 500) = 900 ms of simulated I/O.
  const [passengers, customer, services] = await Promise.all([
    getPassengers(booking.id),
    getCustomer(booking.customerId),
    getServices(booking.id),
  ]);

  return { booking, passengers, customer, services };
}

export default async function MixedFetchingPage() {
  const details = await getBookingDetails("AE1234");

  return (
    <section>
      <h1>Booking {details.booking.reference}</h1>
      <p>{details.passengers.length} passenger(s)</p>
      <p>Customer: {details.customer.name}</p>
      <p>{details.services.length} service(s)</p>
    </section>
  );
}
