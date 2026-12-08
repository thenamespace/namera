/*
 * Static checks on the plan, run before every dry or live run, so a broken reference fails locally instead of half
 * way through writing to PostHog.
 */
import * as Arr from "effect/Array"

import { EVENT_DEFINITIONS } from "../../apps/web/src/lib/analytics/events.ts"
import type { DashboardDef, InsightDef } from "./dashboard.ts"
import { headerBody, insightsOf, overlaps, planTiles } from "./dashboard.ts"
import type { Plan } from "./plan.ts"
import { POSTHOG_EVENTS, WEB_EVENTS } from "./query.ts"

const REF = /"@(action|cohort):([^"]*)"/g
/** `event = 'name'` and `event IN ('a', 'b')` in HogQL. */
const SQL_EVENT = /\bevent\s*(?:=\s*'([^']+)'|IN\s*\(([^)]*)\))/gi
const QUOTED = /'([^']+)'/g

const KNOWN_EVENTS: ReadonlySet<string> = new Set([...Object.keys(EVENT_DEFINITIONS), ...POSTHOG_EVENTS])

const duplicates = (label: string, values: ReadonlyArray<string>): ReadonlyArray<string> =>
  Arr.dedupe(values.filter((value, index) => values.indexOf(value) !== index)).map((value) =>
    `duplicate ${label}: ${value}`
  )

/** Unknown "@action:key" / "@cohort:key" references in `value`. */
const unknownRefs = (where: string, value: unknown, plan: Plan): ReadonlyArray<string> => {
  const known = {
    action: new Set(plan.actions.map((action) => action.key)),
    cohort: new Set(plan.cohorts.map((cohort) => cohort.key))
  }
  return [...JSON.stringify(value).matchAll(REF)].flatMap(([, kind, key]) =>
    known[kind as "action" | "cohort"].has(key ?? "") ? [] : [`${where}: unknown ${kind} "${key}"`]
  )
}

/** The event names a HogQL query filters on. */
export const sqlEvents = (query: string): ReadonlyArray<string> =>
  [...query.matchAll(SQL_EVENT)].flatMap(([, single, list]) =>
    single !== undefined ? [single] : [...(list ?? "").matchAll(QUOTED)].map(([, name]) => name ?? "")
  )

const sqlProblems = (where: string, query: string): ReadonlyArray<string> => {
  const problems = sqlEvents(query)
    .filter((event) => !KNOWN_EVENTS.has(event))
    .map((event) => `${where}: SQL reads '${event}', which is not in the event catalogue`)
  if (/\bFROM sessions\b/.test(query)) {
    return query.includes("'namera.ai'") ? problems : [...problems, `${where}: sessions SQL must keep to namera.ai`]
  }
  if (!query.includes(WEB_EVENTS)) problems.push(`${where}: SQL must filter on ${WEB_EVENTS}`)
  if (!query.includes("{filters}")) problems.push(`${where}: SQL must use {filters} so the date range applies`)
  return problems
}

const insightProblems = (plan: Plan, dashboard: DashboardDef, insight: InsightDef): ReadonlyArray<string> => {
  const where = `${dashboard.key}/${insight.key}`
  const width = insight.size?.w
  return [
    ...unknownRefs(where, insight.query, plan),
    ...(insight.query.kind === "DataVisualizationNode" ? sqlProblems(where, insight.query.source.query) : []),
    ...(width !== undefined && (width < 1 || width > 12) ? [`${where}: width ${width} is not 1 to 12`] : [])
  ]
}

const isCounter = (insight: InsightDef): boolean =>
  insight.query.kind === "InsightVizNode" &&
  (insight.query.source["trendsFilter"] as { readonly display?: string } | undefined)?.display === "BoldNumber"

const dashboardProblems = (plan: Plan, dashboard: DashboardDef): ReadonlyArray<string> => {
  const tiles = planTiles(dashboard)
  const first = dashboard.sections[0]
  return [
    ...duplicates(`${dashboard.key} section`, dashboard.sections.map((section) => section.key)),
    ...duplicates(`${dashboard.key} header`, dashboard.sections.map(headerBody)),
    ...duplicates(`${dashboard.key} insight key`, insightsOf(dashboard).map((insight) => insight.key)),
    ...overlaps(tiles).map((pair) => `${dashboard.key}: tiles overlap: ${pair}`),
    ...tiles
      .filter((tile) => tile.position.x + tile.position.w > 12)
      .map((tile) => `${dashboard.key}/${tile.key}: leaves the 12-column grid`),
    ...(first !== undefined && first.insights.length > 0 && first.insights.every(isCounter)
      ? []
      : [`${dashboard.key}: the first section must be a row of counters`]),
    ...insightsOf(dashboard).flatMap((insight) => insightProblems(plan, dashboard, insight))
  ]
}

/** Text PostHog shows, which must not use "·" as a separator. */
const copy = (plan: Plan): ReadonlyArray<string> => [
  ...plan.actions.flatMap((action) => [action.name, action.description]),
  ...plan.cohorts.flatMap((cohort) => [cohort.name, cohort.description]),
  ...plan.dashboards.flatMap((dashboard) => [
    dashboard.name,
    dashboard.description,
    ...dashboard.sections.map(headerBody),
    ...insightsOf(dashboard).flatMap((insight) => [insight.name, insight.description])
  ])
]

/** Every problem with `plan`; empty when it can be applied. */
export const validatePlan = (plan: Plan): ReadonlyArray<string> => [
  ...duplicates("action key", plan.actions.map((action) => action.key)),
  ...duplicates("action name", plan.actions.map((action) => action.name)),
  ...duplicates("cohort key", plan.cohorts.map((cohort) => cohort.key)),
  ...duplicates("cohort name", plan.cohorts.map((cohort) => cohort.name)),
  ...duplicates("dashboard key", plan.dashboards.map((dashboard) => dashboard.key)),
  ...duplicates("dashboard name", plan.dashboards.map((dashboard) => dashboard.name)),
  // Insights are found by name across the whole project.
  ...duplicates("insight name", plan.dashboards.flatMap((dashboard) => insightsOf(dashboard).map((i) => i.name))),
  ...plan.cohorts.flatMap((cohort) => unknownRefs(`cohort ${cohort.key}`, cohort.filters, plan)),
  ...plan.dashboards.flatMap((dashboard) => dashboardProblems(plan, dashboard)),
  ...copy(plan).filter((text) => text.includes("·")).map((text) => `"·" in copy: ${text}`)
]
