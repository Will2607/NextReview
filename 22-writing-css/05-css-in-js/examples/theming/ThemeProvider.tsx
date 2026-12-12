"use client";

// Theme selection uses state and Styled Components context, so this provider is a Client Component.
// Server Components cannot consume that context. CSS custom properties are the bridge when
// theme values must cross into Server Component markup.

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { ThemeProvider as StyledThemeProvider } from "styled-components";
import { themes, type ThemeName } from "./theme";

interface ThemeControls {
  themeName: ThemeName;
  setThemeName: (themeName: ThemeName) => void;
}

interface AirlineThemeProviderProps {
  children: ReactNode;
}

const ThemeControlsContext = createContext<ThemeControls | null>(null);

export function useThemeControls(): ThemeControls {
  const controls = useContext(ThemeControlsContext);

  if (controls === null) {
    throw new Error("useThemeControls must be used within AirlineThemeProvider.");
  }

  return controls;
}

export function AirlineThemeProvider({ children }: AirlineThemeProviderProps) {
  // The initial theme is deterministic. The server render and the first client render
  // both start with the light theme, which avoids a hydration mismatch.
  // Browser APIs such as window, localStorage, and matchMedia are not read here.
  const [themeName, setThemeName] = useState<ThemeName>("light");
  const theme = themes[themeName];
  const controls = useMemo<ThemeControls>(
    () => ({
      themeName,
      setThemeName,
    }),
    [themeName],
  );

  return (
    <ThemeControlsContext.Provider value={controls}>
      <StyledThemeProvider theme={theme}>
        <div>
          <button
            type="button"
            onClick={() => setThemeName(themeName === "light" ? "dark" : "light")}
          >
            Switch to {themeName === "light" ? "dark" : "light"} theme
          </button>
          {children}
        </div>
      </StyledThemeProvider>
    </ThemeControlsContext.Provider>
  );
}
