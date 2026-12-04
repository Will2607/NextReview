"use client";

import { useSyncExternalStore } from "react";

function subscribeToViewportWidth(onStoreChange: () => void) {
  window.addEventListener("resize", onStoreChange);
  return () => {
    window.removeEventListener("resize", onStoreChange);
  };
}

function getViewportWidth() {
  return window.innerWidth;
}

function getServerViewportWidth() {
  return null;
}

export function HydrationSafeViewport() {
  // getServerSnapshot keeps the first client render aligned with server HTML.
  // After hydration, React reads the browser width and may paint an update.
  const width = useSyncExternalStore(
    subscribeToViewportWidth,
    getViewportWidth,
    getServerViewportWidth
  );

  return (
    <section>
      <h2>Viewport width</h2>
      <p>
        {width === null
          ? "Measuring the browser viewport…"
          : `Current browser width: ${width} pixels`}
      </p>
    </section>
  );
}

export function BrowserViewportDetails() {
  // Restricted usage: imported with next/dynamic { ssr: false } from
  // client-side-rendering.tsx. This render path does not run on the server.
  // Do not import this export into a normal prerendered Client Component.
  const width = window.innerWidth;
  const height = window.innerHeight;

  return (
    <p>
      Browser-only viewport: {width} × {height} pixels
    </p>
  );
}

// Incorrect (documentation only). Do not uncomment in a prerendered component.
//
// const widthDuringRender = window.innerWidth;
// Throws during server HTML generation because window is not defined.
//
// const widthWithGuard =
//   typeof window !== "undefined" ? window.innerWidth : 0;
// Avoids a ReferenceError but still hydrates 0 (server) vs a real width
// (browser). Matching output requires a placeholder, then a client read.
