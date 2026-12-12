import { createTheme } from "@vanilla-extract/css";

// createTheme returns a theme class and the variable references used by style rules.
// The theme class assigns CSS custom properties. The variable references are the names
// that component styles read. Applying the class is what supplies the current values.
export const [airlineThemeClass, vars] = createTheme({
  color: {
    brand: "#0b3a6e",
    brandContrast: "#ffffff",
    text: "#1f2a37",
    textMuted: "#4b5b6b",
    surface: "#ffffff",
    surfaceMuted: "#e8eef6",
    border: "#d5dde7",
    focus: "#1d4ed8",
    success: "#0f6b3c",
    warning: "#8a5a00",
    danger: "#8a1c1c",
    economyBackground: "#eef3f8",
    economyText: "#1f2a37",
    premiumEconomyBackground: "#e7f0ea",
    premiumEconomyText: "#1d4a32",
    businessBackground: "#e8eef8",
    businessText: "#1d3557",
    firstClassBackground: "#f6efe4",
    firstClassText: "#6a4b16",
  },
  space: {
    xs: "0.25rem",
    sm: "0.5rem",
    md: "1rem",
    lg: "1.5rem",
  },
  font: {
    body: '"Segoe UI", "Helvetica Neue", sans-serif',
    sizeSm: "0.875rem",
    sizeMd: "1rem",
    sizeLg: "1.25rem",
  },
  radius: {
    sm: "0.375rem",
    md: "0.75rem",
    pill: "999px",
  },
});

// A second theme reuses the same variable contract with dark-surface values.
// Components keep reading vars. The applied theme class decides the assigned values.
export const airlineDarkThemeClass = createTheme(vars, {
  color: {
    brand: "#8fb4e3",
    brandContrast: "#102033",
    text: "#f4f7fb",
    textMuted: "#c5d0dc",
    surface: "#183049",
    surfaceMuted: "#21405d",
    border: "#3d5a78",
    focus: "#9db7f5",
    success: "#7dcea0",
    warning: "#f0c36a",
    danger: "#f0a0a0",
    economyBackground: "#21405d",
    economyText: "#f4f7fb",
    premiumEconomyBackground: "#1d4a32",
    premiumEconomyText: "#e7f0ea",
    businessBackground: "#1d3557",
    businessText: "#e8eef8",
    firstClassBackground: "#6a4b16",
    firstClassText: "#f6efe4",
  },
  space: {
    xs: "0.25rem",
    sm: "0.5rem",
    md: "1rem",
    lg: "1.5rem",
  },
  font: {
    body: '"Segoe UI", "Helvetica Neue", sans-serif',
    sizeSm: "0.875rem",
    sizeMd: "1rem",
    sizeLg: "1.25rem",
  },
  radius: {
    sm: "0.375rem",
    md: "0.75rem",
    pill: "999px",
  },
});
