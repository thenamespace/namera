/*
 * Typed builders for PostHog insight queries (InsightVizNode and DataVisualizationNode JSON). Event names and property
 * keys are checked against apps/web's event catalogue at compile time: `ev("cta_clicked", { where: [where.is("cta",
 * "get-started")] })` type-checks, a property another event carries does not.
 *
 * Actions and cohorts are created by the same run, so their ids are unknown here: `actionRef("key")` and
 * `cohortRef("key")` emit "@action:key" / "@cohort:key", which the apply step resolves to ids before sending.
 */
import type { AnalyticsEvent, AnalyticsEvents, COMMON_PROPERTIES } from "../../apps/web/src/lib/analytics/events.ts"

/** PostHog's own events the dashboards read. */
export const POSTHOG_EVENTS = [
  "$pageview",
  "$pageleave",
  "$autocapture",
  "$rageclick",
  "$dead_click",
  "$exception",
  "$web_vitals"
] as const

export type PostHogEvent = (typeof POSTHOG_EVENTS)[number]

/** Every event a query may name: the catalogue's and PostHog's. */
export type EventName = AnalyticsEvent | PostHogEvent

/** An event's own property keys; an event without properties (`Record<string, never>`) has none. */
type OwnProperty<P> = string extends keyof P ? never : keyof P & string

/** Every property key the catalogue's events carry. */
export type CatalogueProperty = { readonly [E in AnalyticsEvent]: OwnProperty<AnalyticsEvents[E]> }[AnalyticsEvent]

/** Super properties and page context, on every client event. */
export type CommonProperty = keyof typeof COMMON_PROPERTIES

/** Campaign parameters PostHog records without a `$`: utm_* and the site's own `ref` and `via`. */
export type CampaignProperty = `utm_${"source" | "medium" | "campaign" | "content" | "term"}` | "ref" | "via"

/** The property keys a filter or breakdown on `E` may use. */
export type PropertyOf<E extends EventName> =
  | (E extends AnalyticsEvent ? OwnProperty<AnalyticsEvents[E]> : never)
  | CommonProperty
  | CampaignProperty
  | `$${string}`

/** Any property key of any event. */
export type AnyProperty = PropertyOf<EventName>

export type Operator =
  | "exact"
  | "is_not"
  | "icontains"
  | "not_icontains"
  | "regex"
  | "not_regex"
  | "gt"
  | "gte"
  | "lt"
  | "lte"
  | "is_set"
  | "is_not_set"

type Scalar = string | number | boolean
type FilterValue = string | number | ReadonlyArray<string | number>

export interface EventFilter<K extends string = string> {
  readonly type: "event"
  readonly key: K
  readonly operator: Operator
  readonly value?: FilterValue | undefined
}

export interface ScopedFilter {
  readonly type: "person" | "session"
  readonly key: string
  readonly operator: Operator
  readonly value?: FilterValue | undefined
}

export interface CohortFilter {
  readonly type: "cohort"
  readonly key: "id"
  readonly value: string
}

export interface HogQLFilter {
  readonly type: "hogql"
  readonly key: string
}

export type PropertyFilter<K extends string = AnyProperty> = EventFilter<K> | ScopedFilter | CohortFilter | HogQLFilter

export const actionRef = (key: string): string => `@action:${key}`
export const cohortRef = (key: string): string => `@cohort:${key}`

// PostHog compares Boolean-typed properties with "true" / "false"; strings also match before the type is known.
const scalar = (value: Scalar): string | number => typeof value === "boolean" ? String(value) : value
const filterValue = (value: Scalar | ReadonlyArray<Scalar>): FilterValue =>
  Array.isArray(value) ? value.map(scalar) : scalar(value as Scalar)

/** Property filters. */
export const where = {
  is: <K extends AnyProperty>(key: K, value: Scalar | ReadonlyArray<Scalar>): EventFilter<K> => ({
    type: "event",
    key,
    operator: "exact",
    value: Array.isArray(value) ? filterValue(value) : [scalar(value as Scalar)]
  }),
  event: <K extends AnyProperty>(
    key: K,
    operator: Operator,
    value?: Scalar | ReadonlyArray<Scalar>
  ): EventFilter<K> => ({
    type: "event",
    key,
    operator,
    value: value === undefined ? undefined : filterValue(value)
  }),
  person: (key: `$${string}`, operator: Operator, value?: Scalar | ReadonlyArray<Scalar>): ScopedFilter => ({
    type: "person",
    key,
    operator,
    value: value === undefined ? undefined : filterValue(value)
  }),
  session: (key: `$${string}`, operator: Operator, value?: Scalar | ReadonlyArray<Scalar>): ScopedFilter => ({
    type: "session",
    key,
    operator,
    value: value === undefined ? undefined : filterValue(value)
  }),
  cohort: (key: string): CohortFilter => ({ type: "cohort", key: "id", value: cohortRef(key) }),
  hogql: (expression: string): HogQLFilter => ({ type: "hogql", key: expression })
}

/** Every query reads the site's events only: other apps may share the project. */
export const onWeb = where.is("app", "web")

export type MathType =
  | "total"
  | "dau"
  | "weekly_active"
  | "unique_session"
  | "first_time_for_user"
  | "avg"
  | "sum"
  | "median"
  | "p75"
  | "p90"
  | "avg_count_per_actor"

export interface SeriesNode {
  readonly kind: "EventsNode" | "ActionsNode"
  readonly name: string
  readonly event?: string | undefined
  readonly id?: string | undefined
  readonly custom_name?: string | undefined
  readonly math: MathType
  readonly math_property?: string | undefined
  readonly properties?: ReadonlyArray<PropertyFilter> | undefined
}

/** One event as a series, funnel step or retention entity. */
export const ev = <E extends EventName>(event: E, options: {
  readonly label?: string | undefined
  readonly math?: MathType | undefined
  readonly mathProperty?: PropertyOf<E> | undefined
  readonly where?: ReadonlyArray<PropertyFilter<PropertyOf<E>>> | undefined
} = {}): SeriesNode => ({
  kind: "EventsNode",
  event,
  name: event,
  custom_name: options.label,
  math: options.math ?? "total",
  math_property: options.mathProperty,
  properties: options.where
})

/** One action (by its key in actions.ts) as a series or funnel step. */
export const act = (key: string, options: {
  readonly label?: string | undefined
  readonly math?: MathType | undefined
  readonly where?: ReadonlyArray<PropertyFilter> | undefined
} = {}): SeriesNode => ({
  kind: "ActionsNode",
  id: actionRef(key),
  name: key,
  custom_name: options.label,
  math: options.math ?? "total",
  properties: options.where
})

export interface Breakdown {
  readonly property: string
  readonly type: "event" | "person" | "session" | "hogql"
}

export const by = {
  event: (property: AnyProperty): Breakdown => ({ property, type: "event" }),
  person: (property: `$${string}`): Breakdown => ({ property, type: "person" }),
  session: (property: `$${string}`): Breakdown => ({ property, type: "session" }),
  hogql: (expression: string): Breakdown => ({ property: expression, type: "hogql" })
}

export type Display =
  | "ActionsLineGraph"
  | "ActionsLineGraphCumulative"
  | "ActionsBar"
  | "ActionsStackedBar"
  | "ActionsAreaGraph"
  | "ActionsBarValue"
  | "ActionsPie"
  | "ActionsTable"
  | "BoldNumber"
  | "WorldMap"

export type Interval = "hour" | "day" | "week" | "month"

/** An insight's query: a visualised query node or a SQL (HogQL) table or chart. */
export type Query =
  | {
    readonly kind: "InsightVizNode"
    readonly source: { readonly kind: string; readonly [field: string]: unknown }
  }
  | {
    readonly kind: "DataVisualizationNode"
    readonly display: Display
    readonly source: { readonly kind: "HogQLQuery"; readonly query: string; readonly [field: string]: unknown }
  }

interface Scope {
  readonly dateFrom?: string | undefined
  readonly where?: ReadonlyArray<PropertyFilter> | undefined
}

const base = (scope: Scope, defaultFrom = "-30d") => ({
  dateRange: { date_from: scope.dateFrom ?? defaultFrom },
  filterTestAccounts: true,
  properties: [onWeb, ...(scope.where ?? [])]
})

const breakdownFilter = (breakdown: Breakdown | ReadonlyArray<Breakdown> | undefined, limit: number) => {
  if (breakdown === undefined) return undefined
  if ("property" in breakdown) {
    return { breakdown: breakdown.property, breakdown_type: breakdown.type, breakdown_limit: limit }
  }
  return { breakdowns: breakdown, breakdown_limit: limit }
}

export const trend = (
  options: Scope & {
    readonly series: ReadonlyArray<SeriesNode>
    readonly breakdown?: Breakdown | ReadonlyArray<Breakdown> | undefined
    readonly breakdownLimit?: number | undefined
    readonly display?: Display | undefined
    readonly interval?: Interval | undefined
    /** Across series letters, e.g. "B / A * 100". */
    readonly formula?: string | undefined
    readonly compare?: boolean | undefined
  }
): Query => ({
  kind: "InsightVizNode",
  source: {
    kind: "TrendsQuery",
    ...base(options),
    series: options.series,
    interval: options.interval ?? "day",
    breakdownFilter: breakdownFilter(options.breakdown, options.breakdownLimit ?? 25),
    compareFilter: options.compare === true ? { compare: true } : undefined,
    trendsFilter: { display: options.display ?? "ActionsLineGraph", formula: options.formula, showLegend: true }
  }
})

/** A counter: one number for the dashboard's range, compared with the previous period unless it is a formula. */
export const kpi = (series: SeriesNode, options: Scope & {
  readonly formula?: string | undefined
  readonly extra?: ReadonlyArray<SeriesNode> | undefined
} = {}): Query =>
  trend({
    ...options,
    series: [series, ...(options.extra ?? [])],
    display: "BoldNumber",
    compare: options.formula === undefined
  })

export const funnel = (
  options: Scope & {
    readonly steps: ReadonlyArray<SeriesNode>
    readonly window?: { readonly value: number; readonly unit: "minute" | "hour" | "day" | "week" } | undefined
    readonly breakdown?: Breakdown | undefined
    readonly order?: "ordered" | "strict" | "unordered" | undefined
    readonly viz?: "steps" | "time_to_convert" | "trends" | undefined
  }
): Query => ({
  kind: "InsightVizNode",
  source: {
    kind: "FunnelsQuery",
    ...base(options),
    series: options.steps,
    breakdownFilter: breakdownFilter(options.breakdown, 10),
    funnelsFilter: {
      breakdownAttributionType: "first_touch",
      funnelOrderType: options.order ?? "ordered",
      funnelStepReference: "total",
      funnelVizType: options.viz ?? "steps",
      funnelWindowInterval: options.window?.value ?? 14,
      funnelWindowIntervalUnit: options.window?.unit ?? "day"
    }
  }
})

const entity = (node: SeriesNode) =>
  node.kind === "ActionsNode"
    ? { kind: "ActionsNode", type: "actions", id: node.id, name: node.name }
    : { kind: "EventsNode", type: "events", id: node.event, name: node.event, properties: node.properties }

export const retention = (
  options: Scope & {
    readonly start: SeriesNode
    readonly returning: SeriesNode
    readonly period?: "Day" | "Week" | "Month" | undefined
    readonly intervals?: number | undefined
  }
): Query => ({
  kind: "InsightVizNode",
  source: {
    kind: "RetentionQuery",
    ...base(options, "-12w"),
    retentionFilter: {
      period: options.period ?? "Week",
      retentionReference: "total",
      retentionType: "retention_first_time",
      targetEntity: entity(options.start),
      returningEntity: entity(options.returning),
      totalIntervals: options.intervals ?? 8
    }
  }
})

export const paths = (
  options: Scope & {
    readonly startPoint?: string | undefined
    readonly stepLimit?: number | undefined
  }
): Query => ({
  kind: "InsightVizNode",
  source: {
    kind: "PathsQuery",
    ...base(options),
    pathsFilter: {
      includeEventTypes: ["$pageview"],
      startPoint: options.startPoint,
      stepLimit: options.stepLimit ?? 5,
      edgeLimit: 50,
      stripQueryString: true
    }
  }
})

/**
 * A SQL insight. Event queries filter on `properties.app = 'web'` and put `{filters}` in their WHERE clause, so the
 * dashboard's date range and filters apply; validation checks both.
 */
export const sql = (query: string, options: { readonly display?: Display | undefined } = {}): Query => ({
  kind: "DataVisualizationNode",
  display: options.display ?? "ActionsTable",
  source: {
    kind: "HogQLQuery",
    query: query.trim().replace(/\s+/g, " "),
    filters: { dateRange: { date_from: "-30d" }, filterTestAccounts: true }
  }
})

/** HogQL fragments that tolerate properties stored as strings or JSON scalars. */
export const hq = {
  event: (name: EventName): string => `'${name}'`,
  str: (property: AnyProperty): string => `toString(properties.${property})`,
  num: (property: AnyProperty): string => `toFloat(properties.${property})`,
  isTrue: (property: AnyProperty): string => `toString(properties.${property}) = 'true'`
}

/** The site's own events in SQL: the condition every event query starts from. */
export const WEB_EVENTS = "properties.app = 'web'"
