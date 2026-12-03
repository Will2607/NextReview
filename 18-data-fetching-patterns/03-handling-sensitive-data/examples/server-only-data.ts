// Privileged config lives on the server. Requires Next.js (import "server-only").
// Do not execute with tsx; this study repo does not resolve server-only.
// Credentials are never exported. Returning them from this function would still leak.

import "server-only";

type InternalServiceConfig = {
  apiBaseUrl: string;
  apiKey: string;
};

type PublicServiceInfo = {
  productName: string;
  supportHours: string;
};

function getInternalServiceConfig(): InternalServiceConfig {
  // Read env only when called — not at import — so tests/builds without secrets
  // are not forced to fail until this path runs.
  const apiBaseUrl = process.env.INTERNAL_API_BASE_URL;
  const apiKey = process.env.INTERNAL_API_KEY;

  if (!apiBaseUrl || !apiKey) {
    throw new Error("Internal service configuration is incomplete.");
  }

  return { apiBaseUrl, apiKey };
}

export function getPublicServiceInfo(): PublicServiceInfo {
  // Touch config so missing server env fails closed; do not return apiKey or URL.
  getInternalServiceConfig();

  // Documentation only — do not perform this request:
  // fetch(`${config.apiBaseUrl}/status`, {
  //   headers: { Authorization: `Bearer ${config.apiKey}` },
  // });

  return {
    productName: "Skyline Bookings",
    supportHours: "09:00-18:00 UTC",
  };
}
