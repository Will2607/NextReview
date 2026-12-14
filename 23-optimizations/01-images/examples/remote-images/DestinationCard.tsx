import Image from "next/image";

interface DestinationCardProps {
  destinationName: string;
  country: string;
  description: string;
  /**
   * Remote URL supplied by the caller or by the illustrative default.
   * The default host is images.example.com, a reserved example hostname.
   * It is not claimed to serve a real image or an optimization service.
   * remotePatterns must allow this host and path before the default
   * optimizer can process the URL during manual integration.
   */
  imageUrl?: string;
  imageAlt: string;
}

export function DestinationCard({
  destinationName,
  country,
  description,
  imageUrl = "https://images.example.com/destinations/lisbon.jpg",
  imageAlt,
}: DestinationCardProps) {
  return (
    <article
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "0.75rem",
        maxWidth: "28rem",
      }}
    >
      {/*
        The parent is positioned and given an aspect ratio so the filled
        image has a stable box before the remote resource arrives.
      */}
      <div
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: "16 / 9",
          overflow: "hidden",
        }}
      >
        <Image
          src={imageUrl}
          alt={imageAlt}
          fill
          sizes="(max-width: 48rem) 100vw, 28rem"
          style={{ objectFit: "cover" }}
        />
      </div>
      <h2 style={{ margin: 0 }}>{destinationName}</h2>
      <p style={{ margin: 0 }}>{country}</p>
      <p style={{ margin: 0 }}>{description}</p>
    </article>
  );
}
