# @namera-ai/web

namera.ai: the landing page, docs (`/docs`), policy registry, ecosystem and blog. TanStack Start, Fumadocs (headless,
drawn with `@namera-ai/ui`), MDX content, every page prerendered.

```sh
pnpm --filter @namera-ai/web dev     # http://localhost:3000
pnpm --filter @namera-ai/web build   # prerenders every page and OG image into .output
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

Instrument Serif (display), Inter (headings and text) and JetBrains Mono (code), self-hosted through Fontsource.

## Deploy

A Docker image (`apps/web/Dockerfile`, built from the repository root) running Nitro's Node server on port 8080.
Prerendered pages and OG images are served as static files; server functions and the OG route run for anything
added since the build.

The **Deploy web** workflow (`.github/workflows/deploy-web.yml`, run by hand) builds the image, pushes it to Artifact
Registry and asks `thenamespace/infra` to roll it out. Production builds `main` only; staging builds any ref and points
the site at `https://staging.namera.ai` (`SITE_URL`, read as `VITE_SITE_URL`).

```sh
docker build -f apps/web/Dockerfile -t namera-web .
docker run --rm -p 8080:8080 namera-web
```
