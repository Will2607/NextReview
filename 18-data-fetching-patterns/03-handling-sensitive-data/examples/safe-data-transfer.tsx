// Server Component for an existing App Router app.
// Passes only BookingDTO into presentation — never BookingRecord.
// This module is not "use client" and must not be imported from a client file.

import {
  getBookingForViewer,
  type BookingDTO,
} from "./data-access-layer";

function BookingSummary({ booking }: { booking: BookingDTO }) {
  // Presentation of permitted fields only. No DAL import here.
  return (
    <article>
      <h1>{booking.reference}</h1>
      <p>{booking.passengerName}</p>
      <p>{booking.destination}</p>
      <p>{booking.status}</p>
    </article>
  );
}

export default async function BookingPage() {
  // Teaching fixture. Not authentication.
  // Production must load the viewer from a verified server-side session.
  const viewer = { id: 1, role: "customer" as const };

  const booking = await getBookingForViewer("AE1001", viewer);

  // Safe hand-off: DTO only. A Client Component would receive the same object:
  //
  // "use client";
  // import type { BookingDTO } from "./data-access-layer";
  // export function ClientBookingSummary({ booking }: { booking: BookingDTO }) {
  //   return <p>{booking.reference}</p>;
  // }
  //
  // Server: <ClientBookingSummary booking={booking} />
  // Never import getBookingForViewer into that client file.

  return <BookingSummary booking={booking} />;
}
