import type { ComponentPropsWithoutRef } from "react";
import styled from "styled-components";

export type BookingButtonVariant = "primary" | "secondary";

export interface BookingButtonProps extends ComponentPropsWithoutRef<"button"> {
  variant?: BookingButtonVariant;
  isLoading?: boolean;
}

interface BookingButtonStyleProps {
  $variant: BookingButtonVariant;
}

const BookingButtonRoot = styled.button<BookingButtonStyleProps>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 2.75rem;
  padding: 0.625rem 1rem;
  border-radius: 0.5rem;
  border: 2px solid
    ${({ $variant }) => ($variant === "primary" ? "#0b3a6e" : "#0b3a6e")};
  background: ${({ $variant }) => ($variant === "primary" ? "#0b3a6e" : "transparent")};
  color: ${({ $variant }) => ($variant === "primary" ? "#ffffff" : "#0b3a6e")};
  font-weight: 600;
  cursor: pointer;

  &:hover:not(:disabled) {
    background: ${({ $variant }) => ($variant === "primary" ? "#082c54" : "#e8eef6")};
  }

  &:focus-visible {
    outline: 2px solid #1d4ed8;
    outline-offset: 2px;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
`;

export function BookingButton({
  variant = "primary",
  isLoading = false,
  disabled = false,
  type = "button",
  children,
  ...buttonProps
}: BookingButtonProps) {
  const isDisabled = disabled || isLoading;

  return (
    <BookingButtonRoot
      {...buttonProps}
      $variant={variant}
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading}
      aria-disabled={isDisabled}
    >
      {/* Loading changes the accessible name through visible text and disables activation. */}
      {isLoading ? "Processing booking" : children}
    </BookingButtonRoot>
  );
}
