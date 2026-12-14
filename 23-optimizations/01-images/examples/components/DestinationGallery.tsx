import Image from "next/image";

interface DestinationImageRecord {
  id: string;
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
}

interface DestinationGalleryProps {
  images: DestinationImageRecord[];
}

const illustrativeGallery: DestinationImageRecord[] = [
  {
    id: "lisbon-gallery",
    src: "/images/destinations/lisbon.jpg",
    alt: "Waterfront buildings above the river",
    caption: "Lisbon waterfront at dusk",
    width: 1200,
    height: 800,
  },
  {
    id: "porto-gallery",
    src: "/images/destinations/porto.jpg",
    alt: "Hillside buildings above the river",
    caption: "Porto historic riverfront",
    width: 1200,
    height: 800,
  },
  {
    id: "faro-gallery",
    src: "/images/destinations/faro.jpg",
    alt: "Coastline and harbor",
    caption: "Faro harbor in late afternoon",
    width: 1200,
    height: 800,
  },
];

/*
  Gallery layout:
  - one column below 48rem, with 1rem horizontal padding
  - two columns from 48rem, with 1.5rem horizontal padding and a 1rem gap
  - maximum content width of 72rem
*/
const gallerySizes =
  "(max-width: 47.99rem) calc(100vw - 2rem), calc((min(100vw, 72rem) - 3rem - 1rem) / 2)";

export function DestinationGallery({
  images = illustrativeGallery,
}: Partial<DestinationGalleryProps>) {
  return (
    <section aria-labelledby="destination-gallery-title">
      <h2 id="destination-gallery-title">Destination gallery</h2>
      {/*
        The gallery stays compatible with Server Component usage.
        Images load lazily and are not preloaded.
        Source paths are illustrative and are not assumed to exist.
      */}
      <style>{`
        .destination-gallery {
          display: grid;
          grid-template-columns: 1fr;
          gap: 1rem;
          width: min(100%, 72rem);
          margin-inline: auto;
          padding-inline: 1rem;
          box-sizing: border-box;
        }
        @media (min-width: 48rem) {
          .destination-gallery {
            grid-template-columns: repeat(2, 1fr);
            padding-inline: 1.5rem;
          }
        }
      `}</style>
      <div className="destination-gallery">
        {images.map((image) => (
          <figure key={image.id} style={{ margin: 0 }}>
            <div
              style={{
                position: "relative",
                width: "100%",
                aspectRatio: `${image.width} / ${image.height}`,
                overflow: "hidden",
              }}
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes={gallerySizes}
                loading="lazy"
                style={{ objectFit: "cover" }}
              />
            </div>
            <figcaption>{image.caption}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
