/**
 * Learning objective: combine a base class with a typed variant class.
 *
 * The native disabled attribute is HTML state, not React state, so this
 * remains a Server Component. Selecting styles.primary does not emit new
 * CSS on each render; it chooses which already-built selector matches.
 */

import type { ReactNode } from "react";
import styles from "./BookingButton.module.css";

export type ButtonVariant = "primary" | "secondary";

export type BookingButtonProps = {
  children: ReactNode;
  variant?: ButtonVariant;
  disabled?: boolean;
};

export function BookingButton({
  children,
  variant = "primary",
  disabled = false,
}: BookingButtonProps) {
  const variantClass =
    variant === "primary" ? styles.primary : styles.secondary;

  const className = [styles.button, variantClass].join(" ");

  return (
    <button className={className} type="button" disabled={disabled}>
      {children}
    </button>
  );
}
