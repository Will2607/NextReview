"use client";

import dynamic from "next/dynamic";

// ssr: false must live in this Client Component module. Next.js rejects
// that option when next/dynamic is called from a Server Component.
const BrowserOnlyViewport = dynamic(
  () =>
    // Named exports are not the module default; map the Promise to the
    // BrowserViewportDetails function Next.js should render.
    import("./hydration-mismatch").then(
      (module) => module.BrowserViewportDetails
    ),
  {
    ssr: false,
    loading: () => <p>Loading browser details...</p>,
  }
);

export function ClientSideRenderingExample() {
  return (
    <section>
      <h2>Browser-only widget</h2>
      <p>
        This heading is deterministic and can appear in the initial HTML. The
        viewport widget is omitted from prerender because ssr is false; the
        loading paragraph is the placeholder until that client chunk runs.
      </p>
      <BrowserOnlyViewport />
    </section>
  );
}
