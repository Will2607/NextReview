"use client";

// The registry is a Client Component because it uses useState and useServerInsertedHTML.
// Server Component children passed through this wrapper remain Server Components.

import { useState, type ReactNode } from "react";
import { useServerInsertedHTML } from "next/navigation";
import { ServerStyleSheet, StyleSheetManager } from "styled-components";

interface StyledComponentsRegistryProps {
  children: ReactNode;
}

export default function StyledComponentsRegistry({
  children,
}: StyledComponentsRegistryProps) {
  // Lazy initialization creates one stylesheet for this registry instance.
  // The sheet must not be created at module scope, because a shared instance
  // would mix collected styles across concurrent requests.
  const [styledComponentsStyleSheet] = useState(() => new ServerStyleSheet());

  // During SSR and streaming, collected styles are inserted into the HTML stream
  // before the content that uses them is painted. Clearing the sheet after each
  // flush prevents later chunks from repeating rules that were already emitted.
  useServerInsertedHTML(() => {
    const styles = styledComponentsStyleSheet.getStyleElement();
    styledComponentsStyleSheet.instance.clearTag();
    return <>{styles}</>;
  });

  // Browser rendering follows a different path. After the client takes over,
  // Styled Components inserts styles itself, so the server sheet is not used.
  if (typeof window !== "undefined") {
    return <>{children}</>;
  }

  // On the server, StyleSheetManager directs styled Client Components to write
  // their generated rules into this request-local sheet.
  return (
    <StyleSheetManager sheet={styledComponentsStyleSheet.instance}>
      {children}
    </StyleSheetManager>
  );
}
