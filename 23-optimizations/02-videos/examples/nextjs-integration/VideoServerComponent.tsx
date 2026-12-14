import { VideoWithPoster } from "../loading-strategies/VideoWithPoster";

export type VideoMetadata = {
  id: string;
  title: string;
  description: string;
  src: string;
  type: "video/mp4" | "video/webm";
  poster: string;
  captionsSrc?: string;
};

type VideoServerComponentProps = {
  /**
   * Optional metadata promise supplied by a parent.
   * When omitted, the component uses the self-contained illustrative source.
   */
  metadata?: Promise<VideoMetadata>;
};

/**
 * Illustrative metadata source. A real CMS integration could replace this
 * function with a server-side read of published video metadata.
 * This function performs no network request and does not retrieve video bytes.
 */
async function readIllustrativeVideoMetadata(): Promise<VideoMetadata> {
  return {
    id: "lisbon-destination",
    title: "Lisbon destination presentation",
    description:
      "A short fictional presentation of Lisbon for passengers comparing destinations.",
    src: "/videos/lisbon-destination.mp4",
    type: "video/mp4",
    poster: "/images/posters/lisbon-destination.jpg",
    captionsSrc: "/captions/captions.en.vtt",
  };
}

/**
 * Asynchronous Server Component.
 *
 * Metadata can be retrieved on the server because it is serializable page data.
 * Native playback occurs later, in the browser, after this markup is delivered.
 * The component does not need "use client" because it does not handle events
 * or call browser playback APIs.
 *
 * Retrieving metadata is different from retrieving video bytes. The media
 * playback lifecycle is independent from server rendering.
 */
export async function VideoServerComponent({
  metadata,
}: VideoServerComponentProps) {
  const video = await (metadata ?? readIllustrativeVideoMetadata());

  return (
    <article aria-labelledby={`video-${video.id}-title`}>
      <h2 id={`video-${video.id}-title`}>{video.title}</h2>
      <p>{video.description}</p>
      <VideoWithPoster
        src={video.src}
        type={video.type}
        poster={video.poster}
        title={video.title}
        width={1280}
        height={720}
        captions={
          video.captionsSrc
            ? {
                src: video.captionsSrc,
                srcLang: "en",
                label: "English captions",
              }
            : undefined
        }
      />
    </article>
  );
}
