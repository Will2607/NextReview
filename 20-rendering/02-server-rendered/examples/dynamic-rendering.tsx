import { headers } from "next/headers";
import { connection } from "next/server";

export async function DynamicRenderingExample() {
  // Stops static prerender of the work below. connection() is not a
  // cache. It only waits until a real request exists.
  await connection();

  const generatedAt = new Date().toISOString();

  // headers() is async in current Next.js. Reading it also makes the
  // route request-dependent, so connection() is redundant here and is
  // kept so both request-time mechanisms can be studied together.
  const headerList = await headers();
  // Only Accept-Language: a non-sensitive hint. Missing or blank headers
  // must not crash the page or dump the rest of the Headers object.
  const acceptLanguage = headerList.get("accept-language");
  const languagePreference =
    acceptLanguage === null || acceptLanguage.trim() === ""
      ? "not provided"
      : acceptLanguage;

  // Different document requests can differ in Accept-Language and in
  // this timestamp. Do not print cookies, Authorization, or other headers.

  return (
    <section>
      <h1>Request-time rendering study</h1>
      <p>Generated at request time: {generatedAt}</p>
      <p>Accept-Language: {languagePreference}</p>
    </section>
  );
}
