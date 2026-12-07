import { linkOptions } from "@tanstack/react-router"

/** Facts about the site that more than one place needs. */
export const site = {
  name: "Namera",
  /** The deployment's origin; staging builds set `VITE_SITE_URL`. */
  url: import.meta.env?.VITE_SITE_URL ?? "https://namera.ai",
  description:
    "The permission layer for your wallet: AI agents spend within limits you set, enforced on-chain and revocable in one signature.",
  github: "https://github.com/thenamespace/namera-core",
  githubContent: "https://github.com/thenamespace/namera-core/blob/main/apps/web/content",
  x: "https://x.com/namera_ai",
  install: "pnpm add @namera-ai/sdk"
} as const

/** The header's main links, in order, as typed router link options. */
export const mainNav = [
  { label: "Docs", link: linkOptions({ to: "/docs/$", params: { _splat: "" } }) },
  { label: "Policies", link: linkOptions({ to: "/policies" }) },
  { label: "Ecosystem", link: linkOptions({ to: "/ecosystem" }) },
  { label: "Blog", link: linkOptions({ to: "/blog" }) }
]

/** An absolute URL on the site, for canonical links, feeds and OG tags. */
export const absoluteUrl = (path: string): string => new URL(path, site.url).toString()

/** The OG image of a page: `/` → `/og/index.webp`, `/docs/quickstart` → `/og/docs/quickstart.webp`. */
export const ogImagePath = (path: string): string => `/og${path === "/" ? "/index" : path}.webp`
