import type { Metadata, ResolvingMetadata } from "next";

/**
 * Shared brand metadata for a root layout.
 *
 * metadataBase resolves relative metadata URLs for this segment and its
 * descendants. The title template applies to child segments that define a
 * title, not to this object itself. default is required because a template
 * is present. openGraph is one nested object. A child that sets openGraph
 * replaces this object unless it copies the fields it still needs.
 *
 * Manual integration: export this object as `metadata` from the root layout.
 * Do not also export `generateMetadata` from that same segment.
 */
export const applicationMetadata: Metadata = {
  metadataBase: new URL("https://shop.example.com"),
  title: {
    default: "Northwind Market",
    template: "%s | Northwind Market",
  },
  description: "Product catalogue and order information for Northwind Market.",
  applicationName: "Northwind Market",
  openGraph: {
    title: "Northwind Market",
    description: "Product catalogue and order information for Northwind Market.",
    url: "https://shop.example.com",
    siteName: "Northwind Market",
    type: "website",
    images: [
      {
        url: "/images/northwind-social.png",
        alt: "Northwind Market",
      },
    ],
  },
};

/**
 * Static metadata for one route that does not depend on params or request data.
 *
 * Only title and description are set. A parent openGraph object would remain
 * in effect because this object does not replace that key. The title string
 * still receives the closest parent template during resolution.
 *
 * Static metadata does not decide whether the route itself is statically rendered.
 *
 * Manual integration: export this object as `metadata` from the catalogue page
 * or its layout. Keep it off any file that exports generateMetadata.
 */
export const catalogMetadata: Metadata = {
  title: "Catalogue",
  description: "Public products available from Northwind Market.",
};

export type CatalogueProduct = {
  slug: string;
  name: string;
  summary: string;
  imagePath: string;
};

/**
 * Illustrative catalogue. The image paths are not files in this repository.
 * They show how a relative social image is expressed. metadataBase would
 * resolve them only after this metadata is used in an application that sets it.
 */
export const catalogue: readonly CatalogueProduct[] = [
  {
    slug: "trail-shoes",
    name: "Trail shoes",
    summary: "Trail shoes for mixed terrain, with sizing and shipping details.",
    imagePath: "/images/products/trail-shoes-social.png",
  },
  {
    slug: "wool-coat",
    name: "Wool coat",
    summary: "A wool coat for cold-weather travel, with fabric and care details.",
    imagePath: "/images/products/wool-coat-social.png",
  },
];

function findProduct(slug: string): CatalogueProduct | undefined {
  return catalogue.find((product) => product.slug === slug);
}

type ProductMetadataProps = {
  params: Promise<{ slug: string }>;
};

/**
 * Dynamic product metadata.
 *
 * params is a Promise in Next.js 16. Awaiting it yields the slug. The lookup
 * is the same function a product page would call. A local array does not need
 * fetch memoization. A shared async reader should be wrapped in React cache
 * so the page and this function do one piece of work per render. That
 * memoization is not a persistent data cache.
 *
 * The returned openGraph object replaces the parent openGraph object. Previous
 * images are copied from ResolvingMetadata so the replacement does not drop
 * an inherited image by accident. The canonical path is relative and depends
 * on the application's metadataBase.
 *
 * An unknown slug publishes a generic, non-indexable description. It does not
 * echo the missing slug. robots is a crawler hint, not access control.
 * This function does not make a route dynamic by merely existing.
 *
 * Manual integration: export this function as `generateMetadata` from
 * `app/products/[slug]/page.tsx`. Do not also export `metadata` there.
 */
export async function generateProductMetadata(
  { params }: ProductMetadataProps,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const { slug } = await params;
  const product = findProduct(slug);

  if (product === undefined) {
    return {
      title: "Product unavailable",
      description: "This product is not available in the public catalogue.",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const parentMetadata = await parent;
  const inheritedImages = parentMetadata.openGraph?.images;
  const productImage = { url: product.imagePath, alt: product.name };

  return {
    title: product.name,
    description: product.summary,
    alternates: {
      canonical: `/products/${product.slug}`,
    },
    openGraph: {
      title: product.name,
      description: product.summary,
      url: `/products/${product.slug}`,
      images:
        inheritedImages === undefined
          ? [productImage]
          : [inheritedImages].flat().concat(productImage),
    },
  };
}
