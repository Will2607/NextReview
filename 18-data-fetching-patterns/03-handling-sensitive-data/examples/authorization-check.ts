// Pure policy. No Next.js, no React, no sessions.
// Callers must pass a viewer already verified on the server.
// Types describe shape; they do not authenticate anyone.

export type AuthenticatedViewer = {
  id: number;
  role: "customer" | "booking-support";
};

export type BookingAccessResource = {
  customerId: number;
};

export function canViewBooking(
  viewer: AuthenticatedViewer | null,
  booking: BookingAccessResource
): boolean {
  // Unauthenticated: deny. Authentication ≠ this check; this is authorization.
  if (viewer === null) {
    return false;
  }

  // Customers: ownership only (viewer.id must match booking.customerId).
  if (viewer.role === "customer") {
    return viewer.id === booking.customerId;
  }

  // Teaching policy: booking-support may view. Real support needs extra scopes.
  if (viewer.role === "booking-support") {
    return true;
  }

  // Unknown / unsupported runtime roles: deny by default.
  return false;
}

export function assertBookingAccess(
  viewer: AuthenticatedViewer | null,
  booking: BookingAccessResource
): void {
  if (!canViewBooking(viewer, booking)) {
    throw new Error("Unable to retrieve the requested booking.");
  }
}

// 1. Own booking — allowed:
//    canViewBooking({ id: 1, role: "customer" }, { customerId: 1 }) === true
// 2. Another customer's booking — denied:
//    canViewBooking({ id: 1, role: "customer" }, { customerId: 2 }) === false
// 3. Unauthenticated — denied:
//    canViewBooking(null, { customerId: 1 }) === false
// 4. Fictional booking-support — allowed under this teaching policy:
//    canViewBooking({ id: 99, role: "booking-support" }, { customerId: 2 }) === true

function runEducationalChecks(): void {
  const own = canViewBooking({ id: 1, role: "customer" }, { customerId: 1 });
  const other = canViewBooking({ id: 1, role: "customer" }, { customerId: 2 });
  const anon = canViewBooking(null, { customerId: 1 });
  const support = canViewBooking(
    { id: 99, role: "booking-support" },
    { customerId: 2 }
  );

  console.log(`Own booking allowed: ${own}`);
  console.log(`Cross-customer denied: ${!other}`);
  console.log(`Unauthenticated denied: ${!anon}`);
  console.log(`Booking-support allowed: ${support}`);
}

const invokedPath = process.argv[1]?.replaceAll("\\", "/");
if (invokedPath?.endsWith("authorization-check.ts")) {
  runEducationalChecks();
}
