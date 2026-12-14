import Image from "next/image";

interface DestinationRecord {
  id: string;
  name: string;
  country: string;
  imageSrc: string;
  imageAlt: string;
}

interface DestinationGridProps {
  destinations: DestinationRecord[];
}

/*
  Layout contract used by the sizes value below:
  - one column below 48rem, with 1rem horizontal padding
  - two columns from 48rem until 64rem, with 1.5rem horizontal padding and a 1rem gap
  - three columns from 64rem, with 1.5rem horizontal padding and two 1rem gaps
  - maximum content width of 72rem
  The sizes values are approximate because they ignore scrollbars and borders.
*/
const destinationGridSizes =
  "(max-width: 47.99rem) calc(100vw - 2rem), (max-width: 63.99rem) calc((min(100vw, 72rem) - 3rem - 1rem) / 2), calc((min(100vw, 72rem) - 3rem - 2rem) / 3)";

const illustrativeDestinations: DestinationRecord[] = [
  {
    id: "lisbon",
    name: "Lisbon",
    country: "Portugal",
    imageSrc: "/images/destinations/lisbon.jpg",
    imageAlt: "Lisbon waterfront at dusk",
  },
  {
    id: "porto",
    name: "Porto",
    country: "Portugal",
    imageSrc: "/images/destinations/porto.jpg",
    imageAlt: "Porto hillside buildings above the river",
  },
  {
    id: "faro",
    name: "Faro",
    country: "Portugal",
    imageSrc: "/images/destinations/faro.jpg",
    imageAlt: "Faro coastline and harbor",
  },
  {
    id: "madeira",
    name: "Madeira",
    country: "Portugal",
    imageSrc: "/images/destinations/madeira.jpg",
    imageAlt: "Madeira cliffs above the Atlantic",
  },
];

export function DestinationGrid({
  destinations = illustrativeDestinations,
}: Partial<DestinationGridProps>) {
  return (
    <section aria-labelledby="destination-grid-title">
      <h2 id="destination-grid-title">Destinations</h2>
      {/*
        CSS media queries change the column count. The browser selects image
        candidates from sizes. JavaScript viewport listeners are unnecessary
        for this layout and would discover the viewport later than CSS.
      */}
      <style>{`
        .destination-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 1rem;
          width: min(100%, 72rem);
          margin-inline: auto;
          padding-inline: 1rem;
          box-sizing: border-box;
        }
        @media (min-width: 48rem) {
          .destination-grid {
            grid-template-columns: repeat(2, 1fr);
            padding-inline: 1.5rem;
          }
        }
        @media (min-width: 64rem) {
          .destination-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }
      `}</style>
      <ul className="destination-grid" style={{ listStyle: "none", margin: 0 }}>
        {destinations.map((destination) => (
          <li key={destination.id}>
            <article>
              <div
                style={{
                  position: "relative",
                  width: "100%",
                  aspectRatio: "3 / 2",
                  overflow: "hidden",
                }}
              >
                <Image
                  src={destination.imageSrc}
                  alt={destination.imageAlt}
                  fill
                  sizes={destinationGridSizes}
                  style={{ objectFit: "cover" }}
                />
              </div>
              <h3>{destination.name}</h3>
              <p>{destination.country}</p>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
