/**
 * Learning objective: how a Next.js root layout imports global CSS.
 *
 * This file is educational. Next.js only treats a module as a root layout
 * when it is named layout.tsx (or layout.js) in an app directory that
 * owns that tree. Renaming this example does not register it.
 *
 * Import order is tokens → foundations → responsive overrides so later
 * files can rely on custom properties and can refine layout rules.
 * CSS imports are bundler instructions, not runtime function calls.
 * They do not require "use client". They also do not scope rules to
 * this source file: selectors still match the whole document.
 */

import type { ReactNode } from "react";
import "./design-tokens.css";
import "./globals.css";
import "./responsive-styles.css";

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  // children is the nested layout or page for the current route.
  // Styles reach those elements because the browser loaded the CSS,
  // not because children were passed as a style prop.
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
