export function DestinationGuide() {
  // Deterministic public copy. Nothing here reads cookies, headers,
  // search params, or connection(), so a static *route* may prerender it.
  return (
    <article>
      <h2>Madrid</h2>
      <p>
        Madrid is a published destination guide in this study set. The
        description does not change per visitor.
      </p>
    </article>
  );
}

export function StaticRenderingExample() {
  // Captured when *this component function runs* (build, regeneration,
  // or a dynamic request if the route is dynamic). It is UTC ISO text,
  // not the visitor's local clock.
  const generatedAt = new Date().toISOString();

  return (
    <section>
      <h1>Static destination study</h1>
      <DestinationGuide />
      <p>Adolfo Suárez Madrid–Barajas (MAD) serves this published route.</p>
      <p>Route output generated at {generatedAt}</p>
      <p>
        Mount this component from a temporary App Router page such as
        app/study/server-static/page.tsx. Export no request-time APIs
        there. Repeated full-document requests in a production server
        should reuse the same timestamp if the Full Route Cache serves
        this route. This file alone does not make a route static.
      </p>
    </section>
  );
}
