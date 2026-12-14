import type { CSSProperties } from "react";

/**
 * Illustrative public paths for a fictional passenger-information presentation.
 * A consuming application would place the files under public/. This example
 * does not create those files, and the presentation is not an operational or
 * certified aviation safety resource.
 */
const INFORMATION_VIDEO_SRC = "/videos/airline-information.mp4";
const INFORMATION_POSTER_SRC = "/images/posters/airline-information.jpg";
const INFORMATION_CAPTIONS_SRC = "/captions/captions.en.vtt";

const frameStyle: CSSProperties = {
  display: "block",
  width: "100%",
  height: "auto",
  aspectRatio: "16 / 9",
};

type AirlineSafetyVideoProps = {
  /** When true, attaches the illustrative English caption track. */
  includeCaptions?: boolean;
};

/**
 * Presentational passenger-information video served from local public paths.
 * Playback is user-initiated. Native controls remain available.
 * The caption file is illustrative and must be synchronized with a real video
 * before any production use.
 */
export function AirlineSafetyVideo({
  includeCaptions = true,
}: AirlineSafetyVideoProps) {
  return (
    <section aria-labelledby="passenger-information-heading">
      <h2 id="passenger-information-heading">
        Fictional passenger information presentation
      </h2>
      <p>
        This educational example shows how a locally hosted video can present
        fictional passenger information. It is not an operational safety
        briefing and it does not replace crew instructions.
      </p>
      <video
        controls
        playsInline
        preload="metadata"
        poster={INFORMATION_POSTER_SRC}
        width={1280}
        height={720}
        aria-labelledby="passenger-information-heading"
        style={frameStyle}
      >
        {/*
          The browser-facing URL omits the public directory name.
          preload="metadata" is a hint that duration and similar information
          may be fetched before playback. It does not guarantee that behavior.
        */}
        <source src={INFORMATION_VIDEO_SRC} type="video/mp4" />
        {includeCaptions ? (
          <track
            kind="captions"
            src={INFORMATION_CAPTIONS_SRC}
            srcLang="en"
            label="English captions"
            default
          />
        ) : null}
        The passenger information video is unavailable in this browser.
      </video>
    </section>
  );
}
