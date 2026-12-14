import type { CSSProperties } from "react";

type AccessibleVideoProps = {
  /** Stable identifier used to associate the heading, description, and transcript. */
  id: string;
  src: string;
  type: "video/mp4" | "video/webm";
  title: string;
  description: string;
  poster: string;
  captionsSrc: string;
  captionsLang: string;
  captionsLabel: string;
  /** Transcript paragraphs. A transcript does not replace synchronized captions. */
  transcript: string[];
  width?: number;
  height?: number;
};

const frameStyle: CSSProperties = {
  display: "block",
  width: "100%",
  height: "auto",
};

/**
 * Reusable accessible video. Native controls, captions, and a transcript are
 * provided together. This example does not claim complete accessibility
 * conformance for every type of multimedia content.
 *
 * Videos with important unspoken visual information may also need audio
 * descriptions or a descriptive transcript. Those tracks are additional
 * requirements when the content depends on visual detail that the audio
 * does not communicate.
 *
 * The component does not use client state, so it can render in a Server Component.
 */
export function AccessibleVideo({
  id,
  src,
  type,
  title,
  description,
  poster,
  captionsSrc,
  captionsLang,
  captionsLabel,
  transcript,
  width = 1280,
  height = 720,
}: AccessibleVideoProps) {
  const titleId = `${id}-title`;
  const descriptionId = `${id}-description`;
  const transcriptId = `${id}-transcript`;

  return (
    <article aria-labelledby={titleId}>
      <h2 id={titleId}>{title}</h2>
      <p id={descriptionId}>{description}</p>
      <video
        controls
        playsInline
        preload="none"
        poster={poster}
        width={width}
        height={height}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        style={{
          ...frameStyle,
          aspectRatio: `${width} / ${height}`,
        }}
      >
        <source src={src} type={type} />
        <track
          kind="captions"
          src={captionsSrc}
          srcLang={captionsLang}
          label={captionsLabel}
          default
        />
        {title} is unavailable. The transcript below remains available.
      </video>
      <section aria-labelledby={transcriptId}>
        <h3 id={transcriptId}>Transcript</h3>
        <p>
          The transcript can be read independently. Captions remain synchronized
          with playback and are not replaced by this transcript.
        </p>
        {transcript.map((paragraph, index) => (
          <p key={`${id}-transcript-${index}`}>{paragraph}</p>
        ))}
      </section>
    </article>
  );
}
