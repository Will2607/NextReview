// Educational DAL. Requires a Next.js server module graph (import "server-only").
// Do not run with tsx. Authentication is a teaching fixture on the caller.
// Internal rows never leave this module; only a newly built DTO is returned.

import "server-only";

import {
  assertBookingAccess,
  type AuthenticatedViewer,
} from "./authorization-check";

type BookingRecord = {
  reference: string;
  customerId: number;
  passengerName: string;
  destination: string;
  status: string;
  fraudReviewStatus: string;
  internalNotes: string;
};

export type BookingDTO = {
  reference: string;
  passengerName: string;
  destination: string;
  status: string;
};

const bookings: BookingRecord[] = [
  {
    reference: "AE1001",
    customerId: 1,
    passengerName: "Ada Lovelace",
    destination: "LHR",
    status: "confirmed",
    fraudReviewStatus: "clear",
    internalNotes: "ops hold",
  },
  {
    reference: "AE1002",
    customerId: 2,
    passengerName: "Grace Hopper",
    destination: "JFK",
    status: "confirmed",
    fraudReviewStatus: "review",
    internalNotes: "internal flag",
  },
];

function toBookingDTO(record: BookingRecord): BookingDTO {
  // Explicit fields only. Annotation/Pick would leave fraud and notes on the object.
  return {
    reference: record.reference,
    passengerName: record.passengerName,
    destination: record.destination,
    status: record.status,
  };
}

export async function getBookingForViewer(
  reference: string,
  viewer: AuthenticatedViewer
): Promise<BookingDTO> {
  // viewer must already be trusted server context — not query-string identity.
  const record = bookings.find((item) => item.reference === reference);

  // Same message for missing and forbidden: do not confirm that AE1002 exists.
  if (!record) {
    throw new Error("Unable to retrieve the requested booking.");
  }

  assertBookingAccess(viewer, { customerId: record.customerId });

  return toBookingDTO(record);
}
