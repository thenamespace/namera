/*
 * Where analytics sends, and when it runs. The project key is public (it only writes events); events go through
 * Namespace's managed PostHog reverse proxy, so ad blockers that block posthog.com don't drop them.
 */
export const analyticsConfig = {
  key: import.meta.env.VITE_POSTHOG_KEY ?? "",
  /** Ingestion: the managed reverse proxy. */
  host: import.meta.env.VITE_POSTHOG_HOST ?? "https://t.namespace.ninja",
  /** The PostHog app the proxy fronts, for toolbar and replay links. */
  uiHost: import.meta.env.VITE_POSTHOG_UI_HOST ?? "https://eu.posthog.com",
  /** Hosts counted as production; any other deployment (a Vercel preview) reports `app_env: "preview"`. */
  productionHosts: ["namera.ai", "www.namera.ai"]
} as const

/** Analytics runs in production builds with a key, on any host but localhost (prerender and local previews). */
export function analyticsEnabled(): boolean {
  if (!import.meta.env.PROD || analyticsConfig.key === "" || typeof window === "undefined") return false
  const host = window.location.hostname
  return host !== "localhost" && host !== "127.0.0.1"
}

export const appEnv = (): "production" | "preview" =>
  (analyticsConfig.productionHosts as ReadonlyArray<string>).includes(window.location.hostname)
    ? "production"
    : "preview"
