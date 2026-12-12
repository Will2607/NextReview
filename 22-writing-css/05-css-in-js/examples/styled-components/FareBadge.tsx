import styled from "styled-components";

export type FareCategory = "economy" | "premiumEconomy" | "business" | "firstClass";

export interface FareBadgeProps {
  category: FareCategory;
}

interface FareBadgeStyleProps {
  $variant: FareCategory;
}

interface FareVariantStyle {
  background: string;
  color: string;
  borderColor: string;
  label: string;
}

// Static mappings keep fare appearance bounded to the known categories.
// Selecting a category does not invent a new visual result for arbitrary input.
const fareVariantStyles: Record<FareCategory, FareVariantStyle> = {
  economy: {
    background: "#eef3f8",
    color: "#1f2a37",
    borderColor: "#c5d0dc",
    label: "Economy",
  },
  premiumEconomy: {
    background: "#e7f0ea",
    color: "#1d4a32",
    borderColor: "#b7d0c2",
    label: "Premium Economy",
  },
  business: {
    background: "#e8eef8",
    color: "#1d3557",
    borderColor: "#b7c6dc",
    label: "Business",
  },
  firstClass: {
    background: "#f6efe4",
    color: "#6a4b16",
    borderColor: "#e0d0b4",
    label: "First Class",
  },
};

const FareBadgeRoot = styled.span<FareBadgeStyleProps>`
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.625rem;
  border: 1px solid ${({ $variant }) => fareVariantStyles[$variant].borderColor};
  border-radius: 999px;
  background: ${({ $variant }) => fareVariantStyles[$variant].background};
  color: ${({ $variant }) => fareVariantStyles[$variant].color};
  font-size: 0.875rem;
  font-weight: 600;
`;

export function FareBadge({ category }: FareBadgeProps) {
  const variant = fareVariantStyles[category];

  return (
    <FareBadgeRoot $variant={category}>
      {/* The visible label names the fare, so category meaning does not depend on color alone. */}
      {variant.label}
    </FareBadgeRoot>
  );
}
