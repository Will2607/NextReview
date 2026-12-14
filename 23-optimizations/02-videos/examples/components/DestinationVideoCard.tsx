import type { CSSProperties } from "react";
import { VideoWithPoster } from "../loading-strategies/VideoWithPoster";

type DestinationCaption = {
  src: string;
  srcLang: string;
  label: string;
};

type DestinationVideoCardProps = {
  destinationId: string;
  destinationName: string;
  country: string;
  description: string;
  videoSrc: string;
  videoType: "video/mp4" | "video/webm";
  posterSrc: string;
  captions?: DestinationCaption;
};

const cardStyle: CSSProperties = {
  display: "grid",
  gap: "0.75rem",
  width: "100%",
  maxWidth: "28rem",
};

/**
 * Destination card that keeps business data separate from multimedia presentation.
 * Playback is user-initiated. The card can render in a Server Component.
 *
 * Resource paths are illustrative inputs supplied by the caller.
 */
export function DestinationVideoCard({
  destinationId,
  destinationName,
  country,
  description,
  videoSrc,
  videoType,
  posterSrc,
  captions,
}: DestinationVideoCardProps) {
  const titleId = `destination-${destinationId}-title`;
  const videoTitle = `${destinationName} destination presentation`;

  return (
    <article aria-labelledby={titleId} style={cardStyle}>
      <h2 id={titleId}>{destinationName}</h2>
      <p>{country}</p>
      <p>{description}</p>
      <VideoWithPoster
        src={videoSrc}
        type={videoType}
        poster={posterSrc}
        title={videoTitle}
        width={1280}
        height={720}
        captions={captions}
      />
    </article>
  );
}
