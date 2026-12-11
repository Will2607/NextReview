/**
 * Learning objective: reusable variants via complete, statically detectable
 * class strings. Tailwind scans these literals as text; it cannot infer
 * `bg-${color}-600`. Mapping props to full strings is how source detection
 * succeeds. Native `disabled` is HTML state, not React state.
 */

import type { ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "danger";
export type ButtonSize = "small" | "medium" | "large";

export type BookingButtonProps = {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
};

const BASE_CLASSES =
  "inline-flex items-center justify-center rounded-md font-semibold motion-reduce:transition-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:opacity-55";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "border border-transparent bg-blue-700 text-white hover:bg-blue-800",
  secondary:
    "border border-blue-700 bg-transparent text-blue-700 hover:bg-blue-50 dark:text-blue-300 dark:border-blue-300 dark:hover:bg-slate-800",
  danger:
    "border border-transparent bg-red-700 text-white hover:bg-red-800",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  small: "min-h-8 px-3 text-sm",
  medium: "min-h-10 px-4 text-base",
  large: "min-h-12 px-5 text-lg",
};

export function BookingButton({
  children,
  variant = "primary",
  size = "medium",
  disabled = false,
}: BookingButtonProps) {
  const className = [
    BASE_CLASSES,
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
  ].join(" ");

  return (
    <button className={className} type="button" disabled={disabled}>
      {children}
    </button>
  );
}
