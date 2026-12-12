import type { CSSProperties } from "react";

type AvailabilityStatus = "available" | "limited" | "soldOut";
type BookingStatus = "pending" | "confirmed" | "cancelled";

interface InlineStylesProps {
  flightNumber: string;
  availability: AvailabilityStatus;
  bookingStatus: BookingStatus;
  completedSteps: number;
  totalSteps: number;
}

const availabilityColors: Record<AvailabilityStatus, string> = {
  available: "#0f6b3c",
  limited: "#8a5a00",
  soldOut: "#8a1c1c",
};

const availabilityLabels: Record<AvailabilityStatus, string> = {
  available: "Available",
  limited: "Limited availability",
  soldOut: "Sold out",
};

const bookingStatusColors: Record<BookingStatus, string> = {
  pending: "#8a5a00",
  confirmed: "#0f6b3c",
  cancelled: "#8a1c1c",
};

const bookingStatusLabels: Record<BookingStatus, string> = {
  pending: "Booking pending",
  confirmed: "Booking confirmed",
  cancelled: "Booking cancelled",
};

// Static layout stays in style objects so the example can show typed inline declarations.
// A production design system would usually keep these reusable rules in classes.
const cardStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: 12,
  padding: 16,
  border: "1px solid #d5dde7",
  borderRadius: 12,
  maxWidth: 420,
};

const labelStyle: CSSProperties = {
  margin: 0,
  fontWeight: 600,
};

const trackStyle: CSSProperties = {
  position: "relative",
  height: 8,
  borderRadius: 999,
  backgroundColor: "#e6edf5",
  overflow: "hidden",
};

function clampProgress(completedSteps: number, totalSteps: number): number {
  if (totalSteps <= 0) {
    return 0;
  }

  const ratio = completedSteps / totalSteps;
  return Math.min(100, Math.max(0, Math.round(ratio * 100)));
}

export function InlineStyles({
  flightNumber,
  availability,
  bookingStatus,
  completedSteps,
  totalSteps,
}: InlineStylesProps) {
  const progressPercent = clampProgress(completedSteps, totalSteps);

  // Availability color is chosen from a closed set. The text label remains the
  // accessible source of meaning, so the status does not depend on color alone.
  const availabilityStyle: CSSProperties = {
    color: availabilityColors[availability],
    fontWeight: 600,
  };

  const bookingStyle: CSSProperties = {
    color: bookingStatusColors[bookingStatus],
    fontWeight: 600,
  };

  // Numeric inline values become pixels unless the property is unitless.
  // The progress width is a percentage string because a bare number would be treated as pixels.
  const progressFillStyle: CSSProperties = {
    width: `${progressPercent}%`,
    height: "100%",
    backgroundColor: "#1d4ed8",
  };

  // A custom property can carry the same changing value for a class-based rule.
  // Inline styles cannot express :hover, :focus-visible, or media queries.
  const progressMeterStyle: CSSProperties & { "--booking-progress": string } = {
    "--booking-progress": `${progressPercent}%`,
  };

  return (
    <article style={cardStyle} aria-labelledby="inline-style-flight-title">
      <h2 id="inline-style-flight-title" style={labelStyle}>
        Flight {flightNumber}
      </h2>

      <p style={availabilityStyle}>{availabilityLabels[availability]}</p>
      <p style={bookingStyle}>{bookingStatusLabels[bookingStatus]}</p>

      <div>
        <p style={labelStyle}>Booking progress: {progressPercent}%</p>
        <div
          style={trackStyle}
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressPercent}
          aria-label="Booking progress"
        >
          <div style={progressFillStyle} />
        </div>
        {/*
          The meter keeps the custom property available for stylesheet rules.
          The inline width above demonstrates a dynamic value that should not
          generate a new class for every percentage.
        */}
        <p style={progressMeterStyle}>
          Completed {completedSteps} of {totalSteps} booking steps
        </p>
      </div>
    </article>
  );
}
