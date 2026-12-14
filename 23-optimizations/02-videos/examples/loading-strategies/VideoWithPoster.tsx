import type { CSSProperties } from "react";

type CaptionTrack = {
  src: string;
  srcLang: string;
  label: string;
};

export type VideoWithPosterProps = {
  src: string;
  type: "video/mp4" | "video/webm";
  poster: string;
  title: string;
  width: number;
  height: number;
  captions?: CaptionTrack;
};

const frameStyle: CSSProperties = {
  display: "block",
  width: "100%",
  height: "auto",
};

/**
 * Reusable presentational video for optional, user-initiated multimedia.
 *
 * preload="none" is appropriate because the visitor may never play the video.
 * The value is a hint. It does not necessarily defer the poster request,
 * because the poster is a separate image resource.
 *
 * Native video lazy loading is an optional enhancement only after browser
 * support and React type compatibility have been verified. This component
 * does not set a loading attribute on the video element.
 *
 * No custom loading spinner and no React state are used. Native controls
 * communicate playback state.
 */
export function VideoWithPoster({
  src,
  type,
  poster,
  title,
  width,
  height,
  captions,
}: VideoWithPosterProps) {
  return (
    <video
      controls
      playsInline
      preload="none"
      poster={poster}
      width={width}
      height={height}
      aria-label={title}
      style={{
        ...frameStyle,
        aspectRatio: `${width} / ${height}`,
      }}
    >
      <source src={src} type={type} />
      {captions ? (
        <track
          kind="captions"
          src={captions.src}
          srcLang={captions.srcLang}
          label={captions.label}
        />
      ) : null}
      {title} is unavailable in this browser.
    </video>
  );
}
