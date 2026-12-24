// ============================================================
// 1. Centralised Public Asset Catalogue
// ============================================================

// Centralise known public asset paths to avoid duplicating
// resource URLs throughout application components.
//
// These paths are illustrative. The corresponding files
// must exist in a real application's public directory.

export const PUBLIC_ASSETS = {
    corporateLogo: "/images/corporate-logo.png",
    creditCard: "/images/credit-card.png",
    bankingGuide: "/documents/mobile-banking-guide.pdf",
    feeSchedule: "/documents/fee-schedule.pdf",
    bankIcon: "/icons/bank.svg",
  } as const;
  
  type PublicAssetName = keyof typeof PUBLIC_ASSETS;
  
  // ============================================================
  // 2. Resolving Public Asset URLs
  // ============================================================
  
  // The empty string represents a root-level deployment.
  // The second value represents a banking application
  // deployed beneath an existing domain.
  type ApplicationBasePath = "" | "/banking";
  
  export function getPublicAssetUrl(
    asset: PublicAssetName,
    basePath: ApplicationBasePath = "",
  ): string {
    // The public directory name is not part of the URL.
    return `${basePath}${PUBLIC_ASSETS[asset]}`;
  }
  
  // ============================================================
  // 3. Versioned Static Assets
  // ============================================================
  
  // Each version identifies a separate, published resource.
  // Existing immutable versions should never be overwritten.
  
  export const VERSIONED_ASSETS = {
    bankingGuideV1: "/documents/mobile-banking-guide.v1.pdf",
    bankingGuideV2: "/documents/mobile-banking-guide.v2.pdf",
    corporateLogoV1: "/images/corporate-logo.v1.png",
    corporateLogoV2: "/images/corporate-logo.v2.png",
  } as const;
  
  type VersionedAssetName = keyof typeof VERSIONED_ASSETS;
  
  export function getVersionedAssetUrl(
    asset: VersionedAssetName,
    basePath: ApplicationBasePath = "",
  ): string {
    // Select an explicitly published asset version.
    // This function does not create or rename physical files.
    return `${basePath}${VERSIONED_ASSETS[asset]}`;
  }
  
  // ============================================================
  // 4. Content-Hashed Asset References
  // ============================================================
  
  // Hypothetical asset manifest produced by a publishing process.
  //
  // These values illustrate content-based versioning.
  // They are not hashes generated from actual files.
  
  const CONTENT_HASHED_ASSETS = {
    previousHero: "/images/hero.a1b2c3.webp",
    currentHero: "/images/hero.d4e5f6.webp",
  } as const;
  
  export function demonstrateContentHashing(): void {
    // Different content versions have different cache identities.
    console.info("[Previous Resource]", {
      url: CONTENT_HASHED_ASSETS.previousHero,
    });
  
    console.info("[Updated Resource]", {
      url: CONTENT_HASHED_ASSETS.currentHero,
    });
  
    // The browser requests the updated URL without needing
    // to remove the previously cached resource manually.
  }
  
  // ============================================================
  // 5. CDN Asset URLs
  // ============================================================
  
  // This example uses a fictional CDN domain.
  // No network requests are performed.
  
  const CDN_ORIGIN = "https://cdn.example.com";
  
  export function getCdnAssetUrl(
    asset: PublicAssetName,
  ): string {
    // Public asset URLs require explicit CDN URL construction.
    // Next.js assetPrefix does not rewrite these references.
    return new URL(PUBLIC_ASSETS[asset], CDN_ORIGIN).href;
  }
  
  // ============================================================
  // 6. Cache-Control Policies
  // ============================================================
  
  type AssetCacheCategory =
    | "mutable-public"
    | "immutable-versioned"
    | "public-cdn"
    | "private-sensitive";
  
  // These policies represent different resource requirements.
  // Only the mutable-public entry represents the standard
  // Next.js public-directory caching policy.
  //
  // The remaining entries illustrate policies that may be
  // applicable in deliberately configured delivery mechanisms.
  
  export const CACHE_POLICIES = {
    "mutable-public": "public, max-age=0",
  
    "immutable-versioned":
      "public, max-age=31536000, immutable",
  
    "public-cdn":
      "public, max-age=300, s-maxage=3600",
  
    "private-sensitive": "private, no-store",
  } as const satisfies Record<AssetCacheCategory, string>;
  
  export function getAssetCachePolicy(
    category: AssetCacheCategory,
  ): string {
    return CACHE_POLICIES[category];
  }
  
  // ============================================================
  // 7. Analysing Cache Freshness
  // ============================================================
  
  // This simplified model illustrates HTTP response freshness.
  //
  // A complete HTTP cache implementation must also account
  // for cache directives, response age, validation, request
  // directives and other protocol requirements.
  
  interface CacheFreshness {
    responseAgeSeconds: number;
    freshnessLifetimeSeconds: number;
  }
  
  export function isResponseFresh(
    freshness: CacheFreshness,
  ): boolean {
    const {
      responseAgeSeconds,
      freshnessLifetimeSeconds,
    } = freshness;
  
    // A response becomes stale when its age reaches
    // its configured freshness lifetime.
    return responseAgeSeconds < freshnessLifetimeSeconds;
  }
  
  export function demonstrateCacheFreshness(): void {
    const browserFreshness = isResponseFresh({
      responseAgeSeconds: 600,
      freshnessLifetimeSeconds: 300,
    });
  
    const cdnFreshness = isResponseFresh({
      responseAgeSeconds: 600,
      freshnessLifetimeSeconds: 3600,
    });
  
    // After ten minutes, the browser's cached response is stale,
    // while the shared cache can still consider its response fresh.
    console.info("[Cache Freshness]", {
      browserFreshness,
      cdnFreshness,
    });
  }
  
  // ============================================================
  // 8. Public Documents
  // ============================================================
  
  // Public documents can be accessed directly through URLs.
  // The type makes their intended access classification explicit.
  
  interface PublicDocument {
    title: string;
    access: "public";
    asset: PublicAssetName;
  }
  
  export const publicBankingDocuments: readonly PublicDocument[] = [
    {
      title: "Mobile Banking Guide",
      access: "public",
      asset: "bankingGuide",
    },
    {
      title: "Public Fee Schedule",
      access: "public",
      asset: "feeSchedule",
    },
  ];
  
  export function getPublicDocumentUrl(
    document: PublicDocument,
    basePath: ApplicationBasePath = "",
  ): string {
    return getPublicAssetUrl(document.asset, basePath);
  }
  
  // ============================================================
  // 9. Private Documents
  // ============================================================
  
  // Private documents are represented differently because
  // they must not be exposed as public-directory resources.
  
  interface PrivateDocument {
    documentId: string;
    title: string;
    access: "private";
  }
  
  export const privateAccountStatement: PrivateDocument = {
    documentId: "statement-2026-01",
    title: "January Account Statement",
    access: "private",
  };
  
  export function getPrivateDocumentEndpoint(
    document: PrivateDocument,
    basePath: ApplicationBasePath = "",
  ): string {
    // The URL identifies a protected application endpoint,
    // not the location of a publicly accessible physical file.
    const documentId = encodeURIComponent(document.documentId);
  
    return `${basePath}/api/documents/${documentId}`;
  
    // A real Route Handler must authenticate the requester,
    // verify document ownership or authorization and retrieve
    // the document from private storage.
    //
    // Constructing this URL does not provide authorization.
  }
  
  // ============================================================
  // 10. Headers for an Authorized Private Document
  // ============================================================
  
  // These headers describe a private document response.
  //
  // They should only be used after the server has successfully
  // authenticated the customer and authorized document access.
  
  export function createPrivateDocumentHeaders(): Headers {
    return new Headers({
      "Content-Type": "application/pdf",
      "Content-Disposition":
        'attachment; filename="account-statement.pdf"',
      "Cache-Control":
        getAssetCachePolicy("private-sensitive"),
      "X-Content-Type-Options": "nosniff",
    });
  }
  
  // ============================================================
  // 11. Next.js assetPrefix Configuration
  // ============================================================
  
  // Illustrative configuration for a real Next.js application.
  //
  // The CDN must already be configured to serve the required
  // generated static resources.
  //
  // This example remains commented because the collection
  // must not modify an existing Next.js configuration file.
  
  /*
  
  import type { NextConfig } from "next";
  
  const nextConfig: NextConfig = {
    assetPrefix: "https://cdn.example.com",
  };
  
  export default nextConfig;
  
  */
  
  // ============================================================
  // 12. Next.js basePath Configuration
  // ============================================================
  
  // This example represents an application deployed beneath
  // the /banking subpath rather than the domain root.
  //
  // The application must be built with this configuration.
  
  /*
  
  import type { NextConfig } from "next";
  
  const nextConfig: NextConfig = {
    basePath: "/banking",
  };
  
  export default nextConfig;
  
  */
  
  // ============================================================
  // 13. Custom Caching for Versioned Public Assets
  // ============================================================
  
  // A long-lived cache policy can be appropriate for resources
  // whose filenames change whenever their contents change.
  //
  // This example assumes every file inside public/versioned/
  // follows a strict immutable-resource publishing contract.
  //
  // Verify the effective response headers after deployment.
  
  /*
  
  import type { NextConfig } from "next";
  
  const nextConfig: NextConfig = {
    async headers() {
      return [
        {
          source: "/versioned/:path*",
          headers: [
            {
              key: "Cache-Control",
              value: "public, max-age=31536000, immutable",
            },
          ],
        },
      ];
    },
  };
  
  export default nextConfig;
  
  */
  
  // ============================================================
  // 14. Practical Demonstration
  // ============================================================
  
  // This function demonstrates URL construction and policy
  // selection without accessing files or making network requests.
  
  export function demonstrateStaticAssets(): void {
    // Public application resource.
    console.info("[Public Asset]", {
      url: getPublicAssetUrl("corporateLogo"),
    });
  
    // Resource requested from a subpath deployment.
    console.info("[Base Path Asset]", {
      url: getPublicAssetUrl("corporateLogo", "/banking"),
    });
  
    // Public resource delivered through a hypothetical CDN.
    console.info("[CDN Asset]", {
      url: getCdnAssetUrl("corporateLogo"),
    });
  
    // Two independently cacheable resource versions.
    console.info("[Versioned Assets]", {
      previous: getVersionedAssetUrl("bankingGuideV1"),
      current: getVersionedAssetUrl("bankingGuideV2"),
      cachePolicy: getAssetCachePolicy("immutable-versioned"),
    });
  
    // Default public asset caching policy.
    console.info("[Mutable Asset Policy]", {
      cacheControl: getAssetCachePolicy("mutable-public"),
    });
  
    // Private document endpoint rather than a public file URL.
    console.info("[Private Document]", {
      endpoint: getPrivateDocumentEndpoint(
        privateAccountStatement,
      ),
      cachePolicy: getAssetCachePolicy("private-sensitive"),
    });
  
    demonstrateContentHashing();
    demonstrateCacheFreshness();
  }