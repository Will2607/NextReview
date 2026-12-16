import { Geist, Roboto_Mono } from "next/font/google";

/**
 * Alternative pattern with two families. Do not also import the single-font
 * Geist module into the same application. Each loader call is a separate
 * font instance. This file illustrates a different integration, not an
 * addition to examples/google-fonts/fonts.ts.
 *
 * Compiling either Google loader can require access to Google Fonts at build
 * time. This collection does not compile these calls.
 *
 * The primary sans uses the default preload behavior because interface text
 * is part of the first reading view. The monospaced face sets preload to
 * false so a reference code is not automatically treated as a global early
 * download. If that code is the largest text on the route, the decision
 * should be revisited for that route rather than preloading the face everywhere.
 *
 * Roboto Mono is shown without a weight because the current Next.js multiple-font
 * example treats it as a variable family. An earlier Next.js 16.0 patch should
 * be checked if its font catalog still required an explicit weight.
 */

export const primarySans = Geist({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-primary-sans",
});

export const referenceMono = Roboto_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-reference-mono",
  preload: false,
});
