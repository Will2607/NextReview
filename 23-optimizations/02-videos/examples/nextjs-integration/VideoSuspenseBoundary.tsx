import { Suspense } from "react";
import {
  VideoServerComponent,
  type VideoMetadata,
} from "./VideoServerComponent";

type VideoSuspenseBoundaryProps = {
  metadata?: Promise<VideoMetadata>;
};

function VideoMetadataFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        width: "100%",
        aspectRatio: "16 / 9",
        maxWidth: "48rem",
      }}
    >
      <p>Loading destination video information.</p>
    </div>
  );
}

/**
 * Server Component that places a Suspense boundary around metadata resolution.
 *
 * The child suspends while its metadata promise is pending.
 * The fallback represents that pending metadata. It reserves layout space and
 * provides loading text. It does not track video buffering, download progress,
 * or playback readiness.
 *
 * After metadata resolves, the server component renders the video markup.
 * The browser then loads media according to preload behavior and user action.
 *
 * The fallback may not appear when metadata resolves immediately.
 * Video playback errors occur in the browser and require separate handling.
 */
export function VideoSuspenseBoundary({
  metadata,
}: VideoSuspenseBoundaryProps) {
  return (
    <Suspense fallback={<VideoMetadataFallback />}>
      <VideoServerComponent metadata={metadata} />
    </Suspense>
  );
}
