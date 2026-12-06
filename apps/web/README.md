# @namera-ai/web

namera.ai: the landing page, docs (`/docs`), policy registry, ecosystem and blog. TanStack Start, Fumadocs (headless,
drawn with `@namera-ai/ui`), MDX content, every page prerendered.

```sh
pnpm --filter @namera-ai/web dev     # http://localhost:3000
pnpm --filter @namera-ai/web build   # prerenders every page and OG image into .vercel/output
```

The build's prerender step serves the app on port 3000, so stop the dev server before building.

## Content

| Folder                         | Becomes                                          | Frontmatter                                                   |
| ------------------------------ | ------------------------------------------------ | ------------------------------------------------------------- |
| `content/docs/**`              | `/docs/**`; `meta.json` orders each folder       | `title`, `description`                                        |
| `content/policies/<slug>.mdx`  | `/policies/<slug>`                               | `builder`, `kind`, `summary`, `source`, `contract`, `related` |
| `content/ecosystem/<slug>.mdx` | `/ecosystem/<slug>`                              | `tagline`, `category`, `url`, `chains`, `policies`, `status`  |
| `content/blog/<slug>.mdx`      | `/blog/<slug>`; `draft: true` builds in dev only | `date`, `authors`, `tags`, `draft`                            |

Schemas are in `src/lib/schemas.ts` and are checked at build. A new file is enough: indexes, the sitemap, the RSS
feed, the OG image, search and `llms.txt` pick it up.

**Community policies:** open a PR adding `content/policies/<slug>.mdx` with `source: community` and an `author`.
We review the contract and the page before merging.

## Generated routes

- `/og/<path>.webp`: the page's Open Graph image (Takumi), prerendered for every page.
- `/api/search`: the static search index, downloaded on first search.
- `/llms.txt`, `/llms-full.txt`, `/docs/<page>.md`: the docs for agents. A request with `Accept: text/markdown` to a
  docs page redirects to its `.md`.
- `/sitemap.xml`, `/robots.txt`, `/rss.xml`.

## Fonts

The brand faces are licensed and never committed; see [fonts.md](./fonts.md).

## Deploy

Vercel, through Nitro's `vercel` preset. Pages and OG images are served from the CDN; server functions and the OG
route run as functions for anything not prerendered.
