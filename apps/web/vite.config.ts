import posthog from "@posthog/rollup-plugin"
import tailwindcss from "@tailwindcss/vite"
import { tanstackStart } from "@tanstack/react-start/plugin/vite"
import react from "@vitejs/plugin-react"
import { fumadocsMdx } from "fumadocs-mdx/vite"
import { nitro } from "nitro/vite"
import { defineConfig, loadEnv } from "vite"

// The site's origin: `VITE_SITE_URL` when set; on Vercel, its production domain or the deployment's own URL, so a
// preview's canonical links, OG tags, sitemap and robots point at the preview. Unset, the site is https://namera.ai.
const vercelHost = process.env["VERCEL_ENV"] === "production"
  ? process.env["VERCEL_PROJECT_PRODUCTION_URL"]
  : process.env["VERCEL_BRANCH_URL"] ?? process.env["VERCEL_URL"]
const siteUrl = process.env["VITE_SITE_URL"] ?? (vercelHost === undefined ? undefined : `https://${vercelHost}`)

// The deploy's commit ties analytics events and error stack traces to a release: the Docker build's GIT_SHA, or
// Vercel's. Local builds are "dev".
const release = (process.env["GIT_SHA"] ?? process.env["VERCEL_GIT_COMMIT_SHA"] ?? "dev").slice(0, 12)

/**
 * Source maps go to PostHog error tracking from deploy builds that hold a personal API key and a project id; they are
 * deleted after upload, so the site never serves them. The keys have no `VITE_` prefix, so they are read with
 * `loadEnv` (the environment or .env.local), and a local build ("dev" release) never uploads.
 */
function sourceMaps(mode: string) {
  const env = loadEnv(mode, process.cwd(), "POSTHOG_")
  // The Docker build passes every variable, empty when it isn't configured: empty counts as missing.
  const personalApiKey = env["POSTHOG_PERSONAL_API_KEY"] || undefined
  const projectId = env["POSTHOG_PROJECT_ID"] || undefined
  if (personalApiKey === undefined || projectId === undefined || release === "dev") return []
  return [
    posthog({
      personalApiKey,
      projectId,
      host: env["POSTHOG_APP_HOST"] ?? "https://eu.posthog.com",
      sourcemaps: { enabled: true, releaseName: "namera-web", releaseVersion: release, deleteAfterUpload: true }
    })
  ]
}

export default defineConfig(({ mode }) => ({
  define: {
    "import.meta.env.VITE_RELEASE": JSON.stringify(release),
    ...(siteUrl === undefined ? {} : { "import.meta.env.VITE_SITE_URL": JSON.stringify(siteUrl) })
  },
  plugins: [
    // Compiles the content collections, macros (fumadocs-mdx/macro) in these two modules; must run before the app
    // plugins.
    fumadocsMdx({ macro: { include: ["src/lib/collections.ts", "src/lib/content-collections.ts"] } }),
    tailwindcss(),
    // Every page renders on demand and is cached (see src/lib/cache.ts): nothing is prerendered, so a new page, OG
    // image or feed entry needs no full rebuild, and the server sees every request (agent reads are counted).
    tanstackStart({ router: { quoteStyle: "double", semicolons: false } }),
    react(),
    // A Node server in a Docker image (apps/web/Dockerfile), or Vercel's output when built there. Static assets ship
    // with .br and .gz copies. No WebAssembly: Takumi stays an external, traced package and loads its native binary
    // (bundled, it pulls in the WASM build), and the wasm condition would swap shiki/core for its Oniguruma build.
    nitro({
      preset: process.env["VERCEL"] === "1" ? "vercel" : "node-server",
      compressPublicAssets: { gzip: true, brotli: true },
      wasm: false,
      exportConditions: ["!unwasm"],
      rolldownConfig: { external: ["takumi-js/response", "takumi-js/node"] },
      traceDeps: ["takumi-js"]
    }),
    ...sourceMaps(mode)
  ],
  server: { port: 3000, strictPort: true },
  // The production server, run locally, binds IPv4 so local checks reach it.
  preview: { host: "127.0.0.1" }
}))
