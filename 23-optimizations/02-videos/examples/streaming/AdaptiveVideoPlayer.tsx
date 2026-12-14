"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Hls from "hls.js";

type CaptionTrack = {
  src: string;
  srcLang: string;
  label: string;
};

type AdaptiveVideoPlayerProps = {
  /**
   * HLS manifest URL. The manifest and its segments must already be hosted.
   * Illustrative callers may pass a reserved example URL. That URL is not
   * assumed to provide an operational streaming service.
   */
  manifestUrl: string;
  title: string;
  poster?: string;
  captions?: CaptionTrack;
};

type PlayerStatus = "idle" | "ready" | "unsupported" | "error";

const frameStyle: CSSProperties = {
  display: "block",
  width: "100%",
  height: "auto",
  aspectRatio: "16 / 9",
};

const NATIVE_HLS_TYPE = "application/vnd.apple.mpegurl";

/**
 * Educational HLS player using a native-first strategy.
 *
 * This implementation is a baseline. A production streaming system may need
 * more comprehensive recovery, accessibility, analytics, authorization, and
 * compatibility testing. The optional dependency is hls.js and is not installed
 * by this collection.
 *
 * Each mounted player owns its HLS.js instance. Instances are not shared globally.
 */
export function AdaptiveVideoPlayer({
  manifestUrl,
  title,
  poster,
  captions,
}: AdaptiveVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<PlayerStatus>("idle");
  const [message, setMessage] = useState("Preparing the destination stream.");

  useEffect(() => {
    const video = videoRef.current;

    if (video === null) {
      return;
    }

    let cancelled = false;
    let hls: Hls | null = null;

    const markReady = () => {
      if (cancelled) {
        return;
      }

      setStatus("ready");
      setMessage("The destination stream is ready for playback.");
    };

    const markError = (nextMessage: string) => {
      if (cancelled) {
        return;
      }

      setStatus("error");
      setMessage(nextMessage);
    };

    const handleNativeError = () => {
      markError("The destination stream could not be played.");
    };

    video.addEventListener("error", handleNativeError);

    const nativeSupport = video.canPlayType(NATIVE_HLS_TYPE);

    // canPlayType returns a capability hint. A non-empty result is not a guarantee.
    if (nativeSupport === "probably" || nativeSupport === "maybe") {
      video.src = manifestUrl;
      video.addEventListener("loadedmetadata", markReady);
      setStatus("idle");
      setMessage("Loading the destination stream with native playback.");
    } else if (Hls.isSupported()) {
      hls = new Hls();

      const handleHlsError = (
        _event: typeof Hls.Events.ERROR,
        data: { fatal: boolean },
      ) => {
        if (!data.fatal || cancelled) {
          return;
        }

        // Fatal errors are surfaced once. This baseline does not retry in a loop.
        markError("The destination stream stopped because of a playback error.");
        hls?.destroy();
        hls = null;
      };

      hls.on(Hls.Events.ERROR, handleHlsError);
      hls.on(Hls.Events.MANIFEST_PARSED, markReady);
      hls.attachMedia(video);
      hls.loadSource(manifestUrl);
      setMessage("Loading the destination stream.");
    } else {
      setStatus("unsupported");
      setMessage("This browser cannot play the destination stream.");
    }

    return () => {
      cancelled = true;
      video.removeEventListener("error", handleNativeError);
      video.removeEventListener("loadedmetadata", markReady);

      if (hls !== null) {
        hls.destroy();
        hls = null;
      }

      // Release the native source so a previous manifest is not retained.
      video.removeAttribute("src");
      video.load();
    };
  }, [manifestUrl]);

  const showError = status === "error" || status === "unsupported";

  return (
    <section aria-labelledby="adaptive-video-title">
      <h2 id="adaptive-video-title">{title}</h2>
      <video
        ref={videoRef}
        controls
        playsInline
        preload="metadata"
        poster={poster}
        width={1280}
        height={720}
        aria-label={title}
        style={frameStyle}
      >
        {captions ? (
          <track
            kind="captions"
            src={captions.src}
            srcLang={captions.srcLang}
            label={captions.label}
          />
        ) : null}
        The destination stream is unavailable.
      </video>
      <p role="status">{message}</p>
      {showError ? (
        <p role="alert">
          Playback is unavailable. A transcript should remain available for this
          presentation.
        </p>
      ) : null}
    </section>
  );
}
