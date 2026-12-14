import type { CSSProperties } from "react";

type HeroVideoProps = {
  /** Illustrative promotional video URL. The file is not assumed to exist. */
  src?: string;
  /**
   * Poster URL. The poster should be prepared as an optimized image.
   * The video poster attribute does not invoke next/image optimization.
   */
  poster?: string;
  title?: string;
};

const frameStyle: CSSProperties = {
  display: "block",
  width: "100%",
  height: "auto",
  aspectRatio: "16 / 9",
  backgroundColor: "#102033",
};

/**
 * Landing-page promotional video focused on loading strategy.
 *
 * Playback is user-initiated. Sound is not autoplayed. Native controls remain
 * visible so the visitor can pause, seek, and change volume.
 *
 * Optional muted autoplay is not enabled here. If a later version enabled it,
 * playback would still not be guaranteed, the visitor would still need a way
 * to pause, and reduced-motion preferences would need to be respected.
 * Evaluating prefers-reduced-motion in script would require client-side behavior.
 *
 * This component stays presentational and can render in a Server Component.
 */
export function HeroVideo({
  src = "/videos/coastal-route.mp4",
  poster = "/images/posters/coastal-route.jpg",
  title = "Coastal route promotional video",
}: HeroVideoProps) {
  return (
    <section aria-labelledby="hero-video-title">
      <h2 id="hero-video-title">{title}</h2>
      <p>
        The promotional video waits for the visitor. The poster provides the
        initial visual, and the reserved aspect ratio keeps the surrounding
        layout stable.
      </p>
      <video
        controls
        playsInline
        preload="none"
        poster={poster}
        width={1280}
        height={720}
        aria-labelledby="hero-video-title"
        style={frameStyle}
      >
        {/*
          preload="none" asks the browser not to load media data before playback.
          It is a hint, not a guarantee, and it does not necessarily defer the poster.
        */}
        <source src={src} type="video/mp4" />
        The promotional video is unavailable.
      </video>
    </section>
  );
}
