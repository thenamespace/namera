import { createFileRoute } from "@tanstack/react-router"
import { ImageResponse } from "takumi-js/response"
import { ogFonts } from "../../features/og/fonts.ts"
import { ogContentFor } from "../../features/og/og-content.ts"
import { OgImage } from "../../features/og/og-image.tsx"

// `/og/docs/quickstart.webp` is the card of `/docs/quickstart`; `/og/index.webp` is the home page's. Every card is
// prerendered at build (src/lib/prerender.ts); this route also renders on demand for anything added since.
export const Route = createFileRoute("/og/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const splat = (params._splat ?? "").replace(/\.webp$/, "")
        const path = splat === "index" ? "/" : `/${splat}`
        const content = ogContentFor(path)
        if (content === undefined) return new Response("Not found", { status: 404 })
        const { renderer, sans, serif } = await ogFonts()
        return new ImageResponse(<OgImage {...content} fonts={{ sans, serif }} />, {
          width: 1200,
          height: 630,
          format: "webp",
          quality: 90,
          renderer,
          headers: { "Cache-Control": "public, max-age=86400, immutable" }
        })
      }
    }
  }
})
