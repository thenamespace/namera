import type { CaptureResult, PostHog } from "posthog-js"
import { analyticsConfig, analyticsEnabled, appEnv } from "./config.ts"
import { type AnalyticsEvent, type AnalyticsEvents, TAXONOMY_VERSION } from "./events.ts"
import { pageContext, viewport } from "./page-context.ts"

/*
 * PostHog in the browser. posthog-js (~60 KB) loads once the page is idle, so it never competes with the first paint;
 * calls made before then queue and run once it has loaded. Off in development, on localhost and without a key, and
 * every function here is then a no-op.
 */

type State =
  | { readonly status: "off" }
  | { readonly status: "loading"; readonly waiting: Array<(posthog: PostHog) => void> }
  | { readonly status: "on"; readonly posthog: PostHog }

let state: State = { status: "off" }

const withPostHog = (run: (posthog: PostHog) => void) => {
  if (state.status === "on") run(state.posthog)
  else if (state.status === "loading") state.waiting.push(run)
}

/** Properties never sent, whatever captured them. */
const PRIVATE_PROPERTIES = ["email", "name", "address", "private_key", "mnemonic"]

/** Adds the page's context to every event, drops private properties and trims free text. */
function beforeSend(capture: CaptureResult | null): CaptureResult | null {
  if (capture === null) return null
  const properties = capture.properties
  for (const key of PRIVATE_PROPERTIES) delete properties[key]
  if (typeof properties["query"] === "string") properties["query"] = properties["query"].slice(0, 100)
  const url = typeof properties["$current_url"] === "string" ? properties["$current_url"] : window.location.href
  Object.assign(properties, pageContext(new URL(url).pathname), { viewport: viewport() })
  return capture
}

async function load() {
  const { default: posthog } = await import("posthog-js")
  posthog.init(analyticsConfig.key, {
    api_host: analyticsConfig.host,
    ui_host: analyticsConfig.uiHost,
    defaults: "2026-08-30",
    // Anonymous visitors get no person profile until something identifies them; the cookie is shared with
    // namera.ai's subdomains so a visitor stays one person across them.
    person_profiles: "identified_only",
    persistence: "localStorage+cookie",
    cross_subdomain_cookie: true,
    // Page views on every client navigation; leaves record time on page and scroll depth of the page left.
    capture_pageview: "history_change",
    capture_pageleave: true,
    // Clicks on links and buttons, without copied text.
    autocapture: { capture_copied_text: false },
    rageclick: true,
    capture_dead_clicks: true,
    capture_heatmaps: true,
    capture_exceptions: { capture_unhandled_errors: true, capture_unhandled_rejections: true },
    capture_performance: { web_vitals: true, web_vitals_attribution: true, network_timing: true },
    // Campaign parameters beyond utm_*: our own `ref` and `via` links.
    custom_campaign_params: ["ref", "via"],
    session_recording: { maskAllInputs: true, recordHeaders: false, recordBody: false },
    respect_dnt: true,
    before_send: beforeSend,
    loaded: (instance) => {
      if (new URLSearchParams(window.location.search).has("__posthog_debug")) instance.debug()
    }
  })
  posthog.register({
    app: "web",
    app_env: appEnv(),
    release: import.meta.env.VITE_RELEASE,
    taxonomy_version: TAXONOMY_VERSION
  })
  return posthog
}

/** Starts analytics once the page is idle. Safe to call more than once. */
export function startAnalytics(): void {
  if (state.status !== "off" || !analyticsEnabled()) return
  const waiting: Array<(posthog: PostHog) => void> = []
  state = { status: "loading", waiting }
  const begin = () =>
    void load().then(
      (posthog) => {
        state = { status: "on", posthog }
        for (const run of waiting) run(posthog)
      },
      () => {
        state = { status: "off" }
      }
    )
  if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(begin, { timeout: 2000 })
  else setTimeout(begin, 200)
}

/**
 * In development, where PostHog is off, each event is dispatched on `window` as a `namera:track` event instead, so
 * events can be checked in the browser: `addEventListener("namera:track", (e) => console.log(e.detail))`.
 */
const announce = (event: string, properties: object) => {
  if (import.meta.env.DEV) window.dispatchEvent(new CustomEvent("namera:track", { detail: { event, properties } }))
}

/** Sends one event from the catalogue. */
export function track<E extends AnalyticsEvent>(event: E, properties: AnalyticsEvents[E]): void {
  announce(event, properties)
  withPostHog((posthog) => posthog.capture(event, properties))
}

const recent = new Map<string, number>()

/**
 * Sends a page's view event once: a second call for the same event and page within two seconds (an effect run twice,
 * a re-render) is dropped.
 */
export function trackView<E extends AnalyticsEvent>(event: E, properties: AnalyticsEvents[E]): void {
  const key = `${event} ${window.location.pathname}`
  const now = Date.now()
  if (now - (recent.get(key) ?? 0) < 2000) return
  recent.set(key, now)
  track(event, properties)
}

/** Sends one event and flushes it at once, for clicks that leave the page. */
export function trackBeforeLeaving<E extends AnalyticsEvent>(event: E, properties: AnalyticsEvents[E]): void {
  announce(event, properties)
  withPostHog((posthog) => posthog.capture(event, properties, { send_instantly: true, transport: "sendBeacon" }))
}

/** Reports an error PostHog didn't catch itself, such as one an error boundary handled. */
export function captureError(error: unknown, properties: Record<string, string> = {}): void {
  withPostHog((posthog) => posthog.captureException(error, properties))
}
