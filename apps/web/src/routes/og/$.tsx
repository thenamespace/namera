import { createFileRoute } from "@tanstack/react-router"
import { ImageResponse } from "takumi-js/response"
import { ogRenderer } from "../../features/og/fonts.ts"
import { ogContentFor } from "../../features/og/og-content.ts"
import { OgImage } from "../../features/og/og-image.tsx"
import { groundImage, tileImage } from "../../features/og/og-tiles.ts"
import { IMAGE_CACHE, ResponseCache } from "../../lib/cache.ts"

// `/og/docs/quickstart.webp` is the card of `/docs/quickstart`; `/og/index.webp` is the home page's. Cards render on
// demand with Takumi; the server keeps each one, and shared caches keep it for a week.
const cards = new ResponseCache(300)
export const Route = createFileRoute("/og/$")({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        const key = new URL(request.url).pathname
        const cached = cards.get(key, request)
        if (cached !== undefined) return cached
        const splat = (params._splat ?? "").replace(/\.webp$/, "")
        const path = splat === "index" ? "/" : `/${splat}`
        const content = ogContentFor(path)
        if (content === undefined) return new Response("Not found", { status: 404 })
        const card = new ImageResponse(
          content.ground === undefined
            ? <OgImage {...content} image={await tileImage(content.tile)} />
            : <OgImage {...content} image={undefined} groundImage={await groundImage(content.ground)} />,
          {
            width: 1200,
            height: 630,
            format: "webp",
            quality: 90,
            renderer: await ogRenderer(),
            headers: { "Cache-Control": IMAGE_CACHE }
          }
        )
        return cards.put(key, card, request)
      }
    }
  }
})
