import { style, styleVariants } from "@vanilla-extract/css";
import { vars } from "./tokens.css.ts";

// Base card layout. Theme values are read through variable references, not copied literals.
export const flightCard = style({
  display: "flex",
  flexDirection: "column",
  gap: vars.space.md,
  padding: vars.space.md,
  border: `1px solid ${vars.color.border}`,
  borderRadius: vars.radius.md,
  background: vars.color.surface,
  color: vars.color.text,
  fontFamily: vars.font.body,
  fontSize: vars.font.sizeMd,
  outline: "none",

  selectors: {
    "&:focus-visible": {
      outline: `2px solid ${vars.color.focus}`,
      outlineOffset: "2px",
    },
    "&:hover": {
      borderColor: vars.color.brand,
    },
  },

  "@media": {
    "screen and (min-width: 48rem)": {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
  },
});

export const flightIdentity = style({
  display: "flex",
  flexDirection: "column",
  gap: vars.space.xs,
});

export const airlineName = style({
  margin: 0,
  fontSize: vars.font.sizeLg,
  color: vars.color.text,
});

export const flightNumber = style({
  margin: 0,
  color: vars.color.textMuted,
  fontSize: vars.font.sizeSm,
});

export const routeText = style({
  margin: 0,
  fontWeight: 600,
  color: vars.color.text,
});

export const priceText = style({
  margin: 0,
  fontSize: vars.font.sizeLg,
  fontWeight: 700,
  color: vars.color.brand,
});

export const fareBadge = style({
  display: "inline-flex",
  alignItems: "center",
  padding: `${vars.space.xs} ${vars.space.sm}`,
  borderRadius: vars.radius.pill,
  fontSize: vars.font.sizeSm,
  fontWeight: 600,
});

// Each fare category is a pre-generated class. Runtime code selects one of these classes.
export const fareCategory = styleVariants({
  economy: {
    background: vars.color.economyBackground,
    color: vars.color.economyText,
  },
  premiumEconomy: {
    background: vars.color.premiumEconomyBackground,
    color: vars.color.premiumEconomyText,
  },
  business: {
    background: vars.color.businessBackground,
    color: vars.color.businessText,
  },
  firstClass: {
    background: vars.color.firstClassBackground,
    color: vars.color.firstClassText,
  },
});
