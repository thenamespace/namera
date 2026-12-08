/*
 * The project settings the site's tracking relies on. posthog-js asks for replay, dead clicks, exceptions, heatmaps
 * and web vitals, but each runs only when the project allows it. The project may be shared with other apps, so lists
 * (allowed URLs, test-account filters) only gain entries and nothing is removed.
 */
import * as Predicate from "effect/Predicate"

export const SITE_URL = "https://namera.ai"

const BOOLEAN_SETTINGS = {
  autocapture_exceptions_opt_in: true,
  autocapture_web_vitals_opt_in: true,
  capture_dead_clicks: true,
  capture_performance_opt_in: true,
  heatmaps_opt_in: true,
  session_recording_opt_in: true
} as const

/**
 * Leaves out local runs and previews. `app_env` is "is not preview" rather than "is production" so other apps' events
 * in a shared project, which carry no `app_env`, still count.
 */
export const TEST_ACCOUNT_FILTERS: ReadonlyArray<Readonly<Record<string, unknown>>> = [
  { key: "$host", type: "event", operator: "not_icontains", value: "localhost" },
  { key: "$host", type: "event", operator: "not_icontains", value: "127.0.0.1" },
  { key: "app_env", type: "event", operator: "is_not", value: ["preview"] }
]

/**
 * Whether `current` (as the API returns it) already says everything `desired` says. Only `desired`'s fields are
 * compared: APIs add their own. Arrays of plain values compare as sets, arrays of objects in order, and `null` matches
 * an absent field.
 */
export const matches = (desired: unknown, current: unknown): boolean => {
  if (desired === null || desired === undefined) return current === null || current === undefined
  if (Array.isArray(desired)) {
    if (!Array.isArray(current) || current.length !== desired.length) return false
    if (desired.every((value) => !Predicate.isObject(value))) {
      return desired.every((value) => current.some((other) => matches(value, other)))
    }
    return desired.every((value, index) => matches(value, current[index]))
  }
  if (Predicate.isObject(desired)) {
    if (!Predicate.isObject(current) || Array.isArray(current)) return false
    const fields = current as Readonly<Record<string, unknown>>
    return Object.entries(desired).every(([key, value]) => matches(value, fields[key]))
  }
  return desired === current
}

const stringList = (value: unknown): ReadonlyArray<string> =>
  Array.isArray(value) ? value.filter(Predicate.isString) : []

const objectList = (value: unknown): ReadonlyArray<Readonly<Record<string, unknown>>> =>
  Array.isArray(value) ? value.filter(Predicate.isObject) as ReadonlyArray<Readonly<Record<string, unknown>>> : []

/** The settings the site needs, given the project's current ones. */
export const desiredSettings = (current: Readonly<Record<string, unknown>>): Readonly<Record<string, unknown>> => {
  const appUrls = stringList(current["app_urls"])
  const recordingDomains = stringList(current["recording_domains"])
  const filters = objectList(current["test_account_filters"])
  return {
    ...BOOLEAN_SETTINGS,
    session_recording_minimum_duration_milliseconds: 2000,
    // The toolbar and heatmaps open only on these origins.
    app_urls: appUrls.includes(SITE_URL) ? appUrls : [...appUrls, SITE_URL],
    // No domains means replays record everywhere: adding one would stop recording every other app.
    recording_domains: recordingDomains.length === 0 || recordingDomains.includes(SITE_URL)
      ? current["recording_domains"] ?? null
      : [...recordingDomains, SITE_URL],
    test_account_filters: [
      ...filters,
      ...TEST_ACCOUNT_FILTERS.filter((filter) => !filters.some((existing) => matches(filter, existing)))
    ],
    test_account_filters_default_checked: true
  }
}

/** Only the settings that differ from `current`: what a PATCH must send. */
export const settingsPatch = (current: Readonly<Record<string, unknown>>): Readonly<Record<string, unknown>> =>
  Object.fromEntries(
    Object.entries(desiredSettings(current)).filter(([key, value]) => !matches(value, current[key]))
  )

/** What the API can't set, as steps in PostHog. */
export const MANUAL_STEPS: ReadonlyArray<string> = [
  "Web analytics: Settings > Web analytics > Authorized domains: make sure https://namera.ai is listed, so the Web " +
  "analytics dashboard counts it.",
  "Mark yourself internal: open the toolbar on https://namera.ai (or People > you) and set " +
  "$internal_or_test_user = true, then add that person property to the test-account filters if the project lacks it.",
  "Errored sessions: Session replay > Playlists > New playlist 'Namera: errored sessions' filtered on $exception or " +
  "route_error, then pin it to 'Namera: Quality'.",
  "Billing limits: Organization settings > Billing: set limits for Product analytics and Session replay.",
  "Error tracking source maps: not uploaded yet (needs a CI secret); stack traces stay minified until then.",
  "Person profiles: the site sends identified_only, so person-property cohorts (first referrer) fill only for people " +
  "PostHog has processed; check them after a week of traffic."
]
