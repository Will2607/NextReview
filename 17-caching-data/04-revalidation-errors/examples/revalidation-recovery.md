# Revalidation Failure and Recovery

Educational drill for an **existing** App Router app. Cache Components stay off. Do **not** use `cache: "no-store"` or `dynamic = "force-dynamic"` on the fetch under test.

## 1–4. Lifecycle

1. **Initial success:** origin returns catalog **v1** → Data Cache / ISR can store it.
2. **Failed refresh:** after `revalidate: 10`, origin returns **503** → background revalidation can throw.
3. **Stale preservation:** with a **warm** entry, documented ISR behavior can keep serving last successfully generated data.
4. **Recovery:** origin returns **v2** → a later access can refresh the cache. Service recovery ≠ cache recovery.

HTTP **503** and HTTP **200** with a malformed body are **different** failures. Do not assume identical Data Cache outcomes (docs store typical **200**s; app validation runs after `json()`).

## 5. Cold vs warm

| | Cold | Warm |
| --- | --- | --- |
| Last-good | None | v1 may remain |
| First 503 | User-facing error likely | Page may still show v1 |
| Malformed 200 | No valid app data yet | HTTP cache vs `parsePosts` throw — test separately |

## 6. Failure handling

| Situation | Direction |
| --- | --- |
| Public catalog, warm cache | Prefer last-good; log refresh failures |
| Payments / live stock | Do not treat last-good as authority |
| `parsePosts` throw | Fail the **application** parse; do not invent `[]` |
| `updateTag` / expire-now | Do not assume v1 survives a failed next read |

## 7. Testing guide

### Local educational origin (not production)

Listen only on `127.0.0.1:4001`. Copy into a throwaway file and run with Node (no extra packages):

```js
import http from "node:http";

let mode = "v1"; // v1 | fail | malformed | v2
const v1 = '[{"id":1,"title":"Catalog v1","body":"Warm"}]';
const v2 = '[{"id":1,"title":"Catalog v2","body":"Recovered"}]';

http
  .createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1:4001");

    if (req.method === "POST" && url.pathname === "/mode") {
      let body = "";
      req.on("data", (chunk) => {
        body += chunk;
      });
      req.on("end", () => {
        const nextMode = JSON.parse(body).mode;
        if (["v1", "fail", "malformed", "v2"].includes(nextMode)) {
          mode = nextMode;
        }
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ mode }));
      });
      return;
    }

    if (url.pathname === "/posts") {
      console.log(`GET /posts mode=${mode}`);
      if (mode === "fail") {
        res.writeHead(503);
        res.end("unavailable");
        return;
      }
      if (mode === "malformed") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end('{"unexpected":true}');
        return;
      }
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(mode === "v2" ? v2 : v1);
      return;
    }

    res.writeHead(404);
    res.end();
  })
  .listen(4001, "127.0.0.1", () => {
    console.log("Educational origin http://127.0.0.1:4001");
  });
```

Switch mode from another terminal:

```bash
curl -X POST http://127.0.0.1:4001/mode -H "Content-Type: application/json" -d "{\"mode\":\"fail\"}"
```

### Next.js steps (existing app)

1. Start the origin (`mode=v1`). Keep it up for **`next build`** if the test route prerenders.
2. In an existing Server Component, call `getRevalidatingPosts("http://127.0.0.1:4001/posts")`. Do not scaffold a new app.
3. `npm run build` then `npm run start`. Load the route once so the cache holds **v1**. Confirm a `GET /posts` log.
4. `POST /mode` with `"fail"`. Wait **more than 10 seconds**.
5. Load the route again. Compare **page body** (may still be v1) with **origin logs** (refresh attempt). Unchanged JSON alone proves nothing on a public API; here the origin log is the signal.
6. `POST /mode` with `"v2"`. Load again after the window. Look for **Catalog v2** and a successful origin log.
7. Repeat with `"malformed"` vs `"fail"` as separate drills.

`next dev` HMR is not ISR. Node/`tsx` calling `getRevalidatingPosts` is not the Data Cache.
