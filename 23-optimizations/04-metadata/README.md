# Metadata

Metadata is the information a document publishes about itself for consumers that are not looking at the rendered page. A browser tab, a search crawler, and a social platform all read that information before, or instead of, reading the visible layout. In the Next.js App Router, the Metadata API turns a typed object or a server function into the corresponding document elements.

This chapter explains that mechanism for Next.js 16. It does not generate sitemaps, web app manifests, or social images as separate implementations.

## What metadata is

In a web application, metadata describes a URL: its title, a short summary, the preferred address for that content, the languages in which equivalent pages exist, the image a social platform may show, and the instructions offered to crawlers. Visible page content is what a person reads inside the document body. Metadata is what other systems use to label, classify, or preview that document.

The two can drift apart. A product page can show a correct price in the body and still publish a stale title. A private dashboard can be visually empty of secrets and still place an account number in a description that a crawler or a chat preview can read. Treating metadata as part of the public document, not as an internal comment, is the architectural point.

Metadata can help a search engine understand what a URL is about. It does not guarantee a higher ranking. Ranking depends on many signals that this API does not control. A precise title and a canonical URL are accurate descriptions. They are not a promise of placement in search results.

## The document head

HTML collects much of this description in the `head` element. The `head` is not displayed as page content. User agents and other programs read it while processing the document.

A `title` element supplies the document title. Browsers commonly show it in the tab and use it as the default label for a bookmark. Crawlers often use it as the primary label of the result, subject to their own rewriting.

A `meta` element supplies named information. `charset` declares the character encoding. `name="description"` supplies a summary. `name="viewport"` supplies layout instructions for small screens. `property` attributes carry protocols such as Open Graph.

A `link` element points at a related resource. `rel="canonical"` names the preferred URL. `rel="alternate"` can name a translation. `rel="icon"` names an icon.

```html
<head>
  <meta charset="utf-8" />
  <title>Trail shoes | Northwind Market</title>
  <meta
    name="description"
    content="Trail shoes for mixed terrain, with sizing and shipping details."
  />
  <link rel="canonical" href="https://shop.example.com/products/trail-shoes" />
</head>
```

The charset meta tells the parser which encoding to use. The title names the document. The description summarizes it for consumers that want a short text version. The canonical link says which URL should represent this content when several URLs could show something similar. None of these elements replaces the product name and price rendered in the body.

## Crawling, indexing, and previews

Crawling is the act of requesting URLs and reading responses. Indexing is the decision to store and later retrieve a representation of that URL. A crawler uses the title, description, canonical link, language alternates, and robots directives as evidence. It can ignore them. A `noindex` directive asks cooperating crawlers not to index the URL. It does not hide the URL from someone who already has the address, and it does not authenticate the visitor.

Social sharing previews are a different consumer. A platform fetches the URL, reads a protocol such as Open Graph or Twitter Cards, and builds a card. The card can show a title, a description, and an image that the page body never treats as its main content. Platforms do not render those cards identically. One may prefer a large image. Another may omit the image or rewrite the title. Supplying the fields gives them accurate input. It does not force one visual result.

## The Metadata API

Next.js does not ask every page to hand-write those elements. A Server Component segment in the App Router can export static metadata or an asynchronous generator. Next.js resolves the exports for the route and emits the document elements.

The `Metadata` type from `next` describes the supported fields. Static metadata is a `Metadata` object exported as `metadata`. Dynamic metadata is an async function exported as `generateMetadata`. File-based metadata is a special file, such as `opengraph-image.jpg` or `robots.txt`, placed in an `app` segment. Next.js recognizes the filename and participates in the same resolution.

Resolution walks the route from the root layout toward the page. Objects from those segments are merged. The result becomes tags in the document. The developer does not assemble the `<title>` and `<meta>` strings for the common fields.

```tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Northwind Market",
  description: "Product catalogue and order information.",
};
```

```tsx
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Trail shoes",
    description: "Trail shoes for mixed terrain.",
  };
}
```

Both forms are supported only in Server Components. Metadata has to be resolved on the server so it can be included in the response. A Client Component can be rendered by a page that exports metadata. The export itself stays on the server module. A segment cannot export both `metadata` and `generateMetadata`. The two are alternative sources for the same segment. Next.js rejects the ambiguity rather than trying to guess which one wins.

Even when a route defines no metadata, Next.js adds two defaults:

```html
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
```

Charset fixes the document encoding. Viewport gives a mobile browser a width that matches the device and an initial scale of one. Further viewport settings, including theme color and color scheme, belong to the Viewport API through a `viewport` export or `generateViewport`. The older viewport-related fields on `Metadata` are deprecated. The Metadata API describes the document. The Viewport API describes how the layout viewport should behave. They are neighboring configuration surfaces, not one object.

## Static metadata

Static metadata is an object known when the module is evaluated. It fits titles, descriptions, and social fields that do not depend on the current slug, cookie, or request. A root layout holds the brand. A section layout holds the section. A page replaces only what that URL must say.

An enterprise catalogue can share one description of the company and let each public section supply a shorter title:

```tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Northwind Market",
    template: "%s | Northwind Market",
  },
  description: "Product catalogue and order information for Northwind Market.",
};
```

A child page then exports `title: "Shipping"` and the template produces the document title. The shared description remains until a child replaces `description`.

Static metadata is sufficient when the values do not change per request or per dynamic segment. A marketing page, a stable category landing page, and the root brand are typical cases. "Static metadata" describes the export, not the rendering mode of the route. A route can export a constant metadata object and still be rendered dynamically for other reasons, such as reading cookies in the page. Conversely, a static metadata object can be resolved at build time when the route is prerendered. The export does not, by itself, select the rendering strategy.

## Dynamic metadata

`generateMetadata` computes a `Metadata` object when the values depend on data. It may be async. In Next.js 16 the route `params` argument is a Promise. The function awaits that Promise before reading `slug`. The Promise form lets the framework supply route parameters asynchronously. Using `params.slug` without awaiting would read a property of a Promise, not the segment string.

```tsx
type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = findProduct(slug);

  return {
    title: product.name,
    description: product.summary,
  };
}
```

This is appropriate for a product detail URL, an airline destination URL, or any segment whose title must name the resource. The second argument is `parent`, typed as `ResolvingMetadata`. It is a Promise of the metadata already resolved from parent segments. Awaiting it is how a child copies a parent image or another field it still wants after replacing a nested object.

The page component and `generateMetadata` often need the same product. Repeating a `fetch` to the same URL is automatically memoized for the same data across `generateMetadata`, `generateStaticParams`, layouts, pages, and Server Components during that render. Memoization deduplicates work in one pass. It is not the persistent Data Cache and it does not mean the result is stored for later deployments. When the data does not come from `fetch`, React `cache` can wrap the lookup so both callers share one invocation in that render. A local catalogue lookup is already synchronous. `cache` matters when the shared function does real work.

`generateMetadata` does not automatically force dynamic rendering for every request. If the inputs are known at build time, Next.js can still resolve the function while prerendering. If the function reads runtime data such as cookies, headers, or uncached request-time data, resolution moves to request time. The function's existence is not the signal. The data it touches is.

`searchParams` is available to `generateMetadata` on pages, not on layouts. `redirect` and `notFound` may be called from the function when the resource does not exist. This lesson's example returns an explicit non-indexable result for an unknown product instead of wiring a route.

## Inheritance and merging

Metadata is evaluated from the root segment down to the page:

```text
Root Layout
    |
    v
Nested Layout
    |
    v
Page
```

A child inherits fields it does not set. A field it does set replaces the parent's value for that key. The merge is shallow. Nested objects such as `openGraph` and `robots` are replaced as a whole. The `other` field is the documented exception: custom tag names are merged, and the same tag name still uses the later value.

If the root layout defines `openGraph.title` and `openGraph.description`, and the page defines only `openGraph.title`, the parent's description does not remain. The page's `openGraph` object replaces the parent object. The description is absent unless the page copies it back.

That replacement is why extending parent metadata is explicit. `generateMetadata` awaits `ResolvingMetadata`, reads the fields worth keeping, and returns a complete object for every nested key it sets.

1. The root layout publishes the brand title template, the description, and an Open Graph image.
2. The catalogue layout publishes a section title. It does not set `openGraph`, so the root Open Graph object remains.
3. The product page must name the product. It sets `title` and a new `openGraph` object.
4. Because that object would discard the inherited image, the page awaits the parent and places the previous images into the new object together with the product image.

Omitting `openGraph` on the product page would keep the parent's social title, which would be wrong for the product. Setting `openGraph` without copying images would drop the inherited image. Both results follow from shallow merging. Neither is a deep merge of `title` and `images` inside `openGraph`.

## Titles

`title` as a string sets the segment title. In a layout, that string also becomes the default title for child segments that do not define one, and it is combined with the closest parent template when a template exists. In a page, the string is the route title and is likewise combined with the closest parent template.

`title.default` is the fallback title for child segments that do not define a title. `title.template` adds a prefix or suffix to titles defined in child segments. The documented form uses `%s` for the child title:

```tsx
title: {
  default: "Northwind Market",
  template: "%s | Northwind Market",
}
```

A child that exports `title: "Shipping"` produces `Shipping | Northwind Market`. The template applies to descendants, not to the segment that defines it. A template in `layout.js` does not apply to a title defined in the `page.js` of that same segment. A template in `page.js` has no effect, because a page has no child route segments. `title.default` is required when a template is added. A template also has no effect if no route defines a `title` or `title.default`.

`title.absolute` sets a title that ignores parent templates. A legal or system page that must not wear the marketing suffix uses it. In a layout, an absolute title also defines the default for children and continues to ignore parent templates. Children can still define their own titles.

The practical set is three choices. An inherited title leaves the parent string or default in place. A child string replaces the title and still receives the parent template. An absolute title replaces the title and skips the template.

## Fields that describe the document

**title** is the document name used by the browser UI and commonly by search results. **description** is the short summary emitted as `meta name="description"`. Social fields can reuse these values when their own title or description is missing.

**metadataBase** is an absolute URL, as a string or a `URL`, usually set on the root layout. Relative URLs in metadata fields at that segment and below are resolved against it. `openGraph` images and canonical paths such as `/products/trail-shoes` become `https://shop.example.com/products/trail-shoes` when the base is `https://shop.example.com`. An absolute URL in a field ignores the base. Duplicate slashes between the base and the relative path are normalized. Without a base, social images can fall back to an origin and produce a warning, while some other URL fields can remain relative. Set the base when any metadata URL is relative. The illustrative host in this lesson is `shop.example.com`. It is not a deployed site.

**alternates** emits links for the canonical URL and for other versions of the page. **Canonical URLs** are the preferred address for a piece of content. A navigation URL is any address a person can open. Filters, tracking parameters, and duplicate category paths can all render similar content at different navigation URLs. The canonical link tells cooperating consumers which address should stand for that content. It does not redirect the browser. An incorrect canonical, such as every product pointing at the home page, teaches those consumers the wrong preference.

**Language alternatives** are `alternates.languages` entries, emitted as `hreflang` links. They name URLs for other languages, not translations inside one response. They belong with the internationalization work already studied: locale routing decides which document is served, and these links announce the equivalents. A language code does not add the translated text.

**openGraph** emits Open Graph tags for social previews: title, description, canonical content URL, type, and images. Relative image URLs use `metadataBase`. Audio and video URLs in that object should be absolute.

**twitter** emits Twitter Card tags. `summary_large_image` asks for a large-image card. When Open Graph is present, its title, description, and images can fill missing Twitter fields. When either social object exists, missing social titles and descriptions can also inherit the document title and description.

**robots** emits crawler directives. `index: false` becomes `noindex`. `follow: false` becomes `nofollow`. A separate `googleBot` object can target Googlebot. Next.js emits the tags. Each crawler decides what it honors. These directives do not authenticate a private page.

**icons** emits icon links, including ordinary icons and Apple touch icons. File conventions can supply the same kind of asset without this object.

**authors** emits author metadata. An author object may include a name and an optional URL. **applicationName** emits `application-name`, which identifies the application as distinct from a single page title. The page title changes per route. The application name stays stable when the product should be recognizable as one application.

## Open Graph and social cards

Open Graph is a protocol of `meta` tags, usually with a `property` of `og:title`, `og:description`, `og:url`, `og:type`, and `og:image`. Social platforms request the URL and build a preview from those tags. The title and description in the card can match the document title, or they can be written for sharing. The content URL should be the preferred public URL of that page. The image is a preview asset, not the product gallery.

A destination or product page can publish:

```tsx
openGraph: {
  title: "Trail shoes",
  description: "Trail shoes for mixed terrain, with sizing and shipping details.",
  url: "/products/trail-shoes",
  images: [
    {
      url: "/images/products/trail-shoes-social.png",
      alt: "Trail shoes on a gravel path",
    },
  ],
}
```

With `metadataBase` set to `https://shop.example.com`, the relative image and page URL resolve against that origin. The image path is illustrative. This lesson does not create the file. Twitter Cards express a similar preview through `twitter:card`, `twitter:title`, `twitter:description`, and `twitter:image`. Providing both is useful when a platform reads one protocol more reliably than the other. Rendering still differs by platform, cache, and image dimensions. Image generation with `ImageResponse` is outside this lesson.

## File-based metadata

Next.js also recognizes special files in `app` segments:

| File | Role |
| --- | --- |
| `favicon.ico` | Icon used for bookmarks and similar UI. |
| `icon` | A general icon file, including generated icon modules. |
| `apple-icon` | An Apple touch icon. |
| `opengraph-image` | The Open Graph image for that segment. |
| `twitter-image` | The Twitter Card image for that segment. |
| `robots.txt` | Crawler rules for the site. |
| `sitemap.xml` | A list of URLs for crawlers. |
| `manifest.json` | A web app manifest link for installable-application metadata. |

The framework treats these filenames as metadata. A static image file contributes an image. A code file such as `opengraph-image.tsx` can generate one dynamically. A file deeper in the route tree is the more specific asset. For Open Graph images, the more specific file takes precedence over an image higher in the folder structure.

Configuration can still win over files for the social images. An explicit `openGraph.images` or `twitter.images` value on a page replaces the corresponding file-based images for that segment, including images inherited from parent files. This is another shallow replacement to account for: a page that sets a product image in `openGraph` is choosing the object form over the file convention.

Dynamic metadata files are the code versions of these conventions. They can read `params` and render a response. They are still metadata files, not a reason to build a sitemap product, a PWA, or an image pipeline in this lesson. This collection does not add those files.

## Streaming metadata

For a dynamically rendered page, Next.js can send the initial UI before `generateMetadata` finishes. When the function resolves, the metadata is inserted. Prerendered pages do not take this path. Their metadata is already resolved at build time, so there is nothing left to stream.

```text
Incoming request
    |
    v
Initial UI rendering
    |
    v
Asynchronous metadata resolution
    |
    v
Metadata insertion
```

The diagram describes the dynamic case. The UI stream is not blocked on the metadata function, which improves the moment visual content can appear. The tags are then added. Next.js documents that, for this streaming path, the resolved tags are appended in a way that JavaScript-capable crawlers inspecting the full DOM can read. Googlebot is the documented example.

HTML-limited bots do not execute JavaScript and expect the tags inside `head`. For those user agents, Next.js waits for `generateMetadata` before starting the response, so the metadata is in `head`. Detection uses the request's User-Agent. `htmlLimitedBots` in the Next.js config replaces that detection list. Setting it to match every agent disables streaming metadata for everyone. That option is conceptual here. This lesson does not change `next.config`. Widening the wait increases the time before the response starts, which is why the default detection exists.

Streaming behavior therefore depends on two things: whether the page's metadata was already resolved statically, and whether the caller is treated as an HTML-limited bot. A fully prerendered marketing page does not stream metadata. A product page whose metadata waits on request-time data can.

Cache Components add a further constraint. `generateMetadata` follows the same caching rules as other server code. If it reads cookies, headers, `params`, `searchParams`, or uncached data, it defers to request time. When the rest of the page is fully prerenderable, Next.js requires an explicit decision: cache the metadata data when it does not depend on the request, or mark the page as intentionally dynamic. Streaming runtime metadata beside an otherwise static page is not assumed. A `metadataBase` returned from a function that uses the cache directive must be serializable. A `URL` instance is not. A string is. Those constraints matter only when Cache Components are enabled. They do not change the meaning of the Metadata fields.

This is the same streaming idea studied with loading UI. The shell can leave the server before a slow child finishes. Metadata is one more asynchronous result, with the extra requirement that some crawlers must see it in the initial `head`.

## Architecture

Shared metadata belongs in the root layout or in one module that the root layout exports: `metadataBase`, the title template, the application name, and the default social image. Route segments then publish only what they know. A catalogue layout does not repeat the company description unless it intends to replace it. A product page does not rebuild the whole brand object.

Metadata generation should stay beside the route and call the same data function the page uses. It should not contain pricing rules, inventory writes, or payment logic. The product lookup returns a name and a public summary. The page renders them. The metadata function publishes them. Memoization or `cache` prevents a second identical read. It is not a second catalogue.

Branding stays consistent because the template lives in one parent. Absolute titles are the exception, used when a page must leave the template. Route-specific metadata is the product name, the destination name, or the article title. Internationalized applications pair `alternates.languages` with the locale routes. They do not stuff every language into one description.

Public metadata is world-readable. A product name and a public destination belong there. A booking reference, a payment amount, an account identifier, or a clinical record does not. A private financial dashboard should not put the customer's balance or account number in `title`, `description`, or Open Graph fields. Those fields can be stored by crawlers, proxies, and share previews. `robots: { index: false }` asks crawlers not to index the URL. It does not check the visitor's session. Authentication and authorization still protect the page.

Common mistakes follow from the rules above. Identical metadata on every URL makes products indistinguishable to search and social consumers. A canonical URL that points at the wrong host merges distinct pages in the eyes of cooperating crawlers. Defining `openGraph` in a child without copying the parent fields drops inherited images and descriptions. Exporting metadata from a Client Component is unsupported. Reading `params` synchronously does not match the Next.js 16 Promise convention. Putting private data in a description publishes it. Expecting the API to raise search rankings misunderstands what a title can do.

The practical recommendations are small. Put the base URL and the title template in the root layout. Use a static object until a segment truly depends on data. Await `params`. Share the read between the page and `generateMetadata`. Treat nested objects as replacements. Keep secrets out of every metadata field. Use `noindex` only as a crawler hint beside real access control.
