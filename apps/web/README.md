# @namera-ai/web

namera.ai: the landing page, docs (`/docs`), policy registry, ecosystem and blog. TanStack Start, Fumadocs (headless,
drawn with `@namera-ai/ui`), MDX content, every page rendered on demand and cached.

```sh
pnpm --filter @namera-ai/web dev     # http://localhost:3000
pnpm --filter @namera-ai/web build   # the Node server in .output (about 20 s)
PORT=3200 node apps/web/.output/server/index.mjs   # run the production build locally
```

## Rendering and caching

Nothing is prerendered: pages, OG images, feeds and the search index render when first requested, so new content
needs no full rebuild and the server sees every request. Content only changes with a deploy, so (`src/lib/cache.ts`):

| What                                     | `Cache-Control`                                   | In the server                     |
| ---------------------------------------- | ------------------------------------------------- | --------------------------------- |
| Pages, sitemap, RSS, robots, search      | `max-age=0, s-maxage=600, stale-while-revalidate` | kept after the first render, gzip |
| OG images (`/og/<path>.webp`, Takumi)    | a day in browsers, a week at the edge             | kept after the first render       |
| `llms.txt`, `llms-full.txt`, `.md` pages | `max-age=300`, never at the edge                  | gzipped per request, counted      |
| 404 pages                                | `s-maxage=60`                                     | not kept                          |

Browsers always revalidate pages, so a deploy shows at once; a CDN in front keeps them for ten minutes. The server's own
cache (bounded, least recently used) is cleared by each deploy. Responses report `x-cache: hit` or `miss`.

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

- `/og/<path>.webp`: the page's Open Graph image (Takumi), rendered on first request.
- `/api/search`: the search index, one document downloaded on first search.
- For agents (`src/lib/llms.ts`): `/llms.txt` (llmstxt.org structure, absolute links), `/llms-full.txt`, and a
  Markdown twin of every docs page, policy, case study and post at its URL plus `.md`; `Accept: text/markdown` on those
  pages redirects to the twin. Each twin opens with a pointer to `llms.txt`, and each HTML page carries a visually
  hidden one. `npx afdocs check <url>` audits all of it (24 of 28 checks pass, 2 skipped; the docs sidebar puts content
  10 to 50% down the HTML, a warning).
- `/sitemap.xml`, `/robots.txt`, `/rss.xml`.

## Analytics

PostHog, through Namespace's managed reverse proxy (`https://t.namespace.ninja`, so ad blockers don't drop events) to
the EU cloud. The browser client (`src/lib/analytics/client.ts`) loads posthog-js once the page is idle, and only in
production builds with a key, off localhost. Every event carries `app: "web"`, `app_env` (`production` on namera.ai,
`preview` elsewhere), `taxonomy_version`, and the page's `page_type`, `page_slug` and `viewport`. The server records
agents reading `llms.txt`, `llms-full.txt` and docs `.md` pages (`src/lib/analytics/server.ts`).

| Variable                   | Where         | What                                                         |
| -------------------------- | ------------- | ------------------------------------------------------------ |
| `VITE_POSTHOG_KEY`         | build, server | The project API key (`phc_`); analytics is off without it    |
| `VITE_POSTHOG_HOST`        | build, server | Ingestion host, default the proxy                            |
| `VITE_POSTHOG_UI_HOST`     | build         | The PostHog app, default `https://eu.posthog.com`            |
| `POSTHOG_PERSONAL_API_KEY` | provisioning  | A personal API key (`phx_`), never committed                 |
| `POSTHOG_PROJECT_ID`       | provisioning  | The project's id                                             |
| `POSTHOG_APP_HOST`         | provisioning  | The PostHog app's API host, default `https://eu.posthog.com` |

**Adding an event:** add it to `AnalyticsEvents` and `EVENT_DEFINITIONS` in `src/lib/analytics/events.ts` (snake_case
`object_verb`, past tense, nothing personal), send it with `track("event", { ... })` or mark the element
(`data-cta`, `data-section`; see `src/lib/analytics/dom.ts`), describe any new property in
`scripts/posthog/definitions.ts` (the type check fails until you do), and bump `TAXONOMY_VERSION` when an event's
meaning changes.

**Debugging:** in development PostHog is off and each event is dispatched on `window` instead:
`addEventListener("namera:track", (e) => console.log(e.detail))`. On a deployed build, add `?__posthog_debug` to any
URL to log what posthog-js sends.

**Dashboards as code:** `scripts/posthog/` holds the project settings, actions, cohorts, dashboards and event
definitions, built from the event catalogue. Objects are named `Namera: ...` with descriptions starting
`[namera-web]`, so the project can be shared; reruns update in place (ids in `scripts/posthog/.state/`) and never
delete anything.

```sh
pnpm posthog:plan                                   # validate and write scripts/posthog/.out/plan.json, no keys
pnpm posthog:apply                                  # apply everything (keys from apps/web/.env.local or the env)
pnpm posthog:apply --check                          # then run every insight's query on PostHog
pnpm posthog:apply --only dashboards --dashboard docs
pnpm posthog:apply --only definitions               # after new events have arrived
```

The apply refuses to run unless the project's API token is `VITE_POSTHOG_KEY`. The personal API key needs the scopes
`action:write`, `cohort:write`, `dashboard:write`, `insight:write`, `event_definition:write`,
`property_definition:write`, `project:write` and `query:read`. It prints what the API can't set (authorized domains,
internal users, a replay playlist) as steps to do by hand.

## Fonts

Instrument Serif (display), Inter (headings and text) and JetBrains Mono (code), self-hosted through Fontsource.

## Deploy

A Docker image (`apps/web/Dockerfile`, built from the repository root) running Nitro's Node server on port 8080.
Every page renders on demand and is cached (see Rendering and caching). Builds take the commit as `GIT_SHA`, the
release events and error stack traces are tagged with; with the `posthog_personal_api_key` BuildKit secret and
`POSTHOG_PROJECT_ID`, they upload source maps to PostHog error tracking and delete them. The workflow reads
`vars.POSTHOG_KEY`, `vars.POSTHOG_PROJECT_ID` and `secrets.POSTHOG_PERSONAL_API_KEY`, and annotates each deploy in
PostHog.

The **Deploy web** workflow (`.github/workflows/deploy-web.yml`, run by hand) builds the image, pushes it to Artifact
Registry and asks `thenamespace/infra` to roll it out. Production builds `main` only; staging builds any ref and points
the site at `https://staging.namera.ai` (`SITE_URL`, read as `VITE_SITE_URL`).

```sh
docker build -f apps/web/Dockerfile -t namera-web .
docker run --rm -p 8080:8080 namera-web
```
