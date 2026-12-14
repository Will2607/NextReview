import type { CSSProperties } from "react";

type VideoMimeType = "video/mp4" | "video/webm";

type NativeVideoProps = {
  /** Primary media URL. The file is supplied by the consuming application. */
  src: string;
  /** MIME type of the primary source, including the container. */
  type: VideoMimeType;
  /** Optional alternative source offered when the primary type is unsuitable. */
  alternativeSrc?: string;
  /** MIME type of the alternative source. Required when alternativeSrc is set. */
  alternativeType?: VideoMimeType;
  /** Accessible name announced for the video. */
  title: string;
  /** Optional still image shown before playback provides a frame. */
  poster?: string;
  /** Intrinsic display width used to reserve layout space. */
  width: number;
  /** Intrinsic display height used to reserve layout space. */
  height: number;
  /**
   * Preload hint. This is a browser hint, not a guarantee of what will load.
   * Optional videos should usually use "none".
   */
  preload?: "none" | "metadata" | "auto";
};

const frameStyle: CSSProperties = {
  display: "block",
  width: "100%",
  height: "auto",
  maxWidth: "100%",
};

/**
 * Presentational native video. The browser owns source selection, buffering,
 * decoding, and native controls. This component does not use state or events,
 * so it can render in a Server Component.
 *
 * The referenced media files are illustrative inputs. They are not assumed to exist.
 */
export function NativeVideo({
  src,
  type,
  alternativeSrc,
  alternativeType,
  title,
  poster,
  width,
  height,
  preload = "metadata",
}: NativeVideoProps) {
  const hasAlternative =
    typeof alternativeSrc === "string" &&
    alternativeSrc.length > 0 &&
    typeof alternativeType === "string";

  return (
    <video
      controls
      playsInline
      preload={preload}
      poster={poster}
      width={width}
      height={height}
      aria-label={title}
      style={{
        ...frameStyle,
        aspectRatio: `${width} / ${height}`,
      }}
    >
      {/*
        When alternative sources exist, the browser examines them in order and
        selects the first source it considers playable. A MIME type names the
        container and does not by itself prove that the codecs inside can be decoded.
      */}
      {hasAlternative ? (
        <>
          <source src={src} type={type} />
          <source src={alternativeSrc} type={alternativeType} />
        </>
      ) : (
        <source src={src} type={type} />
      )}
      Your browser cannot play this video. A transcript should remain available
      beside the player when the content is informational.
    </video>
  );
}
