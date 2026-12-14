import type { CSSProperties } from "react";

const YOUTUBE_EMBED_ORIGIN = "https://www.youtube.com/embed/";
const YOUTUBE_VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

type YouTubeEmbedProps = {
  /**
   * YouTube video identifier supplied by the consumer.
   * Arbitrary iframe URLs are not accepted.
   */
  videoId: string;
  /** Accessible title for the embedded player. */
  title: string;
};

const frameStyle: CSSProperties = {
  display: "block",
  width: "100%",
  aspectRatio: "16 / 9",
  border: 0,
};

function isYouTubeVideoId(videoId: string): boolean {
  return YOUTUBE_VIDEO_ID_PATTERN.test(videoId);
}

/**
 * Server Component compatible YouTube embed.
 * The iframe URL is built only from a fixed trusted origin and a validated id.
 *
 * Creating this iframe causes the browser to request a third-party document.
 * That request can include additional scripts, cookies, or other storage,
 * depending on the provider. This component does not guarantee privacy compliance.
 *
 * The embed is not created unless the consumer supplies an identifier.
 * An invalid identifier renders an accessible message instead of an iframe.
 */
export function YouTubeEmbed({ videoId, title }: YouTubeEmbedProps) {
  if (!isYouTubeVideoId(videoId)) {
    return (
      <p role="status">
        The destination video cannot be embedded because the video identifier is
        not valid.
      </p>
    );
  }

  const embedUrl = `${YOUTUBE_EMBED_ORIGIN}${videoId}`;

  return (
    <iframe
      src={embedUrl}
      title={title}
      width={1280}
      height={720}
      loading="lazy"
      allowFullScreen
      allow="fullscreen; picture-in-picture"
      referrerPolicy="strict-origin-when-cross-origin"
      style={frameStyle}
    />
  );
}
