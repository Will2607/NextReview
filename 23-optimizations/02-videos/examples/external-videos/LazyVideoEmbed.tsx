"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { YouTubeEmbed } from "./YouTubeEmbed";

type LazyVideoEmbedProps = {
  /** Validated later by YouTubeEmbed. The iframe is not created before activation. */
  videoId: string;
  /** Accessible title used for the facade and for the embedded player. */
  title: string;
  /**
   * Local or otherwise trusted poster URL.
   * The initial facade does not request a third-party thumbnail.
   */
  posterSrc: string;
};

const facadeStyle: CSSProperties = {
  position: "relative",
  width: "100%",
  aspectRatio: "16 / 9",
  overflow: "hidden",
  backgroundColor: "#102033",
};

const posterStyle: CSSProperties = {
  display: "block",
  width: "100%",
  height: "100%",
  objectFit: "cover",
};

const buttonStyle: CSSProperties = {
  position: "absolute",
  left: "50%",
  top: "50%",
  transform: "translate(-50%, -50%)",
};

/**
 * Client Component because the facade must remember activation and because
 * focus is moved after the player replaces the button.
 *
 * Until the visitor activates the button, no external iframe is created.
 * That avoids third-party player requests for visitors who never start the video.
 * Click-to-load behavior is not automatic consent compliance.
 */
export function LazyVideoEmbed({
  videoId,
  title,
  posterSrc,
}: LazyVideoEmbedProps) {
  const [activated, setActivated] = useState(false);
  const playerRegionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!activated) {
      return;
    }

    // Move focus to the player region so keyboard users are not left on a removed button.
    playerRegionRef.current?.focus();
  }, [activated]);

  if (!activated) {
    return (
      <div style={facadeStyle}>
        {/*
          The poster is an ordinary image from a caller-supplied local or trusted path.
          It is not loaded from the video provider.
        */}
        <img src={posterSrc} alt="" width={1280} height={720} style={posterStyle} />
        <p>{title}</p>
        <button
          type="button"
          style={buttonStyle}
          onClick={() => setActivated(true)}
        >
          Play {title}
        </button>
      </div>
    );
  }

  return (
    <div
      ref={playerRegionRef}
      tabIndex={-1}
      aria-label={title}
      style={{ width: "100%", aspectRatio: "16 / 9" }}
    >
      {/*
        The iframe is created only after activation.
        Autoplay is not requested here. If a later change requested autoplay
        after this user activation, browser policy could still prevent playback.
      */}
      <YouTubeEmbed videoId={videoId} title={title} />
    </div>
  );
}
