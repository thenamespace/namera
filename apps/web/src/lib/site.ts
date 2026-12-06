import { linkOptions } from "@tanstack/react-router"

/** Facts about the site that more than one place needs. */
export const site = {
  name: "Namera",
  url: "https://namera.ai",
  description:
    "Permissions for AI agents: session keys that can only do what you allow, enforced on-chain and revocable in one signature.",
  github: "https://github.com/namera-ai/namera",
  githubContent: "https://github.com/namera-ai/namera/blob/v2/apps/web/content",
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
