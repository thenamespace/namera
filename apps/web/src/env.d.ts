/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** The deployment's origin; see vite.config.ts. */
  readonly VITE_SITE_URL?: string
  /** PostHog project key (public, phc_…); analytics is off without it. */
  readonly VITE_POSTHOG_KEY?: string
  /** PostHog ingestion host; defaults to the managed reverse proxy. */
  readonly VITE_POSTHOG_HOST?: string
  /** The PostHog app the proxy fronts. */
  readonly VITE_POSTHOG_UI_HOST?: string
  /** The deploy's commit (12 characters), or "dev"; set by vite.config.ts. */
  readonly VITE_RELEASE: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
