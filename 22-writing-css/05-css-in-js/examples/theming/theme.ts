export type ThemeName = "light" | "dark";

export interface AirlineTheme {
  name: ThemeName;
  colors: {
    brand: {
      primary: string;
      primaryHover: string;
      accent: string;
    };
    semantic: {
      success: string;
      warning: string;
      danger: string;
      info: string;
    };
    text: {
      primary: string;
      secondary: string;
      inverse: string;
      onPrimary: string;
    };
    surface: {
      canvas: string;
      raised: string;
      muted: string;
      border: string;
      focus: string;
    };
  };
  spacing: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
  };
  typography: {
    fontFamily: string;
    fontSizeSm: string;
    fontSizeMd: string;
    fontSizeLg: string;
    fontWeightRegular: number;
    fontWeightBold: number;
    lineHeight: number;
  };
  radii: {
    sm: string;
    md: string;
    lg: string;
    pill: string;
  };
  breakpoints: {
    sm: string;
    md: string;
    lg: string;
  };
}

const sharedSpacing: AirlineTheme["spacing"] = {
  xs: "0.25rem",
  sm: "0.5rem",
  md: "1rem",
  lg: "1.5rem",
  xl: "2rem",
};

const sharedTypography: AirlineTheme["typography"] = {
  fontFamily: '"Segoe UI", "Helvetica Neue", sans-serif',
  fontSizeSm: "0.875rem",
  fontSizeMd: "1rem",
  fontSizeLg: "1.25rem",
  fontWeightRegular: 400,
  fontWeightBold: 700,
  lineHeight: 1.5,
};

const sharedRadii: AirlineTheme["radii"] = {
  sm: "0.375rem",
  md: "0.75rem",
  lg: "1rem",
  pill: "999px",
};

const sharedBreakpoints: AirlineTheme["breakpoints"] = {
  sm: "40rem",
  md: "48rem",
  lg: "64rem",
};

// Both themes implement AirlineTheme, so components can read the same token paths.
export const lightTheme: AirlineTheme = {
  name: "light",
  colors: {
    brand: {
      primary: "#0b3a6e",
      primaryHover: "#082c54",
      accent: "#c45c26",
    },
    semantic: {
      success: "#0f6b3c",
      warning: "#8a5a00",
      danger: "#8a1c1c",
      info: "#1d4ed8",
    },
    text: {
      primary: "#1f2a37",
      secondary: "#4b5b6b",
      inverse: "#ffffff",
      onPrimary: "#ffffff",
    },
    surface: {
      canvas: "#f4f7fb",
      raised: "#ffffff",
      muted: "#e8eef6",
      border: "#d5dde7",
      focus: "#1d4ed8",
    },
  },
  spacing: sharedSpacing,
  typography: sharedTypography,
  radii: sharedRadii,
  breakpoints: sharedBreakpoints,
};

export const darkTheme: AirlineTheme = {
  name: "dark",
  colors: {
    brand: {
      primary: "#8fb4e3",
      primaryHover: "#b7d0f0",
      accent: "#f0a36b",
    },
    semantic: {
      success: "#7dcea0",
      warning: "#f0c36a",
      danger: "#f0a0a0",
      info: "#9db7f5",
    },
    text: {
      primary: "#f4f7fb",
      secondary: "#c5d0dc",
      inverse: "#1f2a37",
      onPrimary: "#102033",
    },
    surface: {
      canvas: "#102033",
      raised: "#183049",
      muted: "#21405d",
      border: "#3d5a78",
      focus: "#9db7f5",
    },
  },
  spacing: sharedSpacing,
  typography: sharedTypography,
  radii: sharedRadii,
  breakpoints: sharedBreakpoints,
};

export const themes: Record<ThemeName, AirlineTheme> = {
  light: lightTheme,
  dark: darkTheme,
};
