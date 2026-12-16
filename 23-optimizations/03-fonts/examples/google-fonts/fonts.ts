import { Geist } from "next/font/google";

/**
 * Single shared Geist definition for application text.
 *
 * The loader sits at module scope with literal options so Next.js can analyze
 * it during compilation. Processing can download Geist from the Google Fonts
 * source at build time. This collection does not compile the module.
 *
 * Geist is variable in the current Next.js font guide, so weight is omitted.
 * CSS can still select a supported weight with font-weight. Extra axes are
 * not requested. Next.js includes the weight axis by default and does not
 * automatically include every other axis the specimen may offer.
 *
 * subsets names the Latin subset used by the Next.js Geist example and marks
 * it for preload while preload remains at its documented default of true.
 * Naming Latin does not prove that every non-Latin file is absent, and it
 * does not prove full coverage for every language that uses Latin script.
 *
 * display "swap" matches the documented default: text can paint with a
 * fallback, and the preferred face may replace it later.
 *
 * className applies the generated family. variable only defines
 * --font-application-sans. A stylesheet must consume that custom property
 * before it changes font-family.
 */
export const applicationSans = Geist({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-application-sans",
});
