import tailwindcss from "@tailwindcss/vite"
import { tanstackStart } from "@tanstack/react-start/plugin/vite"
import react from "@vitejs/plugin-react"
import { fumadocsMdx } from "fumadocs-mdx/vite"
import { nitro } from "nitro/vite"
import { defineConfig } from "vite"
import { prerenderPages } from "./src/lib/prerender.ts"

// The site's origin: `VITE_SITE_URL` when set; on Vercel, its production domain or the deployment's own URL, so a
// preview's canonical links, OG tags, sitemap and robots point at the preview. Unset, the site is https://namera.ai.
const vercelHost = process.env["VERCEL_ENV"] === "production"
  ? process.env["VERCEL_PROJECT_PRODUCTION_URL"]
  : process.env["VERCEL_BRANCH_URL"] ?? process.env["VERCEL_URL"]
const siteUrl = process.env["VITE_SITE_URL"] ?? (vercelHost === undefined ? undefined : `https://${vercelHost}`)

export default defineConfig({
  ...(siteUrl === undefined ? {} : { define: { "import.meta.env.VITE_SITE_URL": JSON.stringify(siteUrl) } }),
  plugins: [
    // Compiles the MDX collections in source.config.ts into `.source/`; must run before the app plugins.
    fumadocsMdx(),
    tailwindcss(),
    tanstackStart({
      router: { quoteStyle: "double", semicolons: false },
      // Every page is static. Crawling finds linked pages; `pages` adds the ones nothing links to (OG images, feeds,
      // the search index, llms files).
      prerender: { enabled: true, crawlLinks: true, failOnError: true },
      pages: await prerenderPages()
    }),
    react(),
    // A Node server in a Docker image (apps/web/Dockerfile), or Vercel's output when built there: prerendered files
    // are served as static assets; server functions and the OG route run for anything not prerendered. No
    // WebAssembly: Takumi runs its native addon, and the wasm condition would swap shiki/core for its Oniguruma build.
    nitro({ preset: process.env["VERCEL"] === "1" ? "vercel" : "node-server", wasm: false })
  ],
  server: { port: 3000, strictPort: true }
})
