# Caching Comparison

Same endpoint; only the Data Cache policy changes. Cache Components are not enabled.

```ts
await fetch(url, { cache: "force-cache" });
await fetch(url, { cache: "no-store" });
```

## Request flows

Independent requests in which the corresponding `fetch` actually runs (not the same render pass):

**Cached (`force-cache`)**

```text
Request A → cache miss → external API → store response
Request B → matching fresh entry → reuse response
```

**Uncached (`no-store`)**

```text
Request A → external API
Request B → external API
```

## Comparison

| | `force-cache` | `no-store` |
| --- | --- | --- |
| Data Cache | Used | Bypassed |
| Origin on repeat traffic | Often skipped | Contacted |
| Staleness risk | Yes | Lower (for that fetch) |
| Personalized payloads | Dangerous if shared | Safer starting point |

## Business scenarios

- **Public product catalog:** `force-cache`. Copy is shared and usually slow-changing.
- **Current inventory:** `no-store`. A cached count sells stock that is gone.
- **Personalized account information:** `no-store` as a starting point. A shared cache key can leak User A’s payload to User B. This is not a substitute for authentication.

## How to test in an existing App Router app

Import into a Server Component already in the project (do not scaffold a new app):

```ts
import { getCachedPosts } from "../17-caching-data/examples/cached-fetch";
import { getUncachedPosts } from "../17-caching-data/examples/uncached-fetch";
```

`tsx` or plain Node.js run the platform `fetch`. They **do not** reproduce the Next.js Data Cache. Identical JSON does not prove a hit; jsonplaceholder often returns a stable body. Log requests **at the origin** (or use host cache metrics) to see whether Next.js skipped the network.

## Development vs production

`next dev` HMR may reuse even `no-store` responses until navigation or a full reload. `next build` may fetch once while prerendering a static route. Prefer a production build plus origin logs over hot-reload eyeballing.
