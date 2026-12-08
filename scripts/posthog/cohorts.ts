/*
 * Dynamic cohorts, in the cohorts API's filter shape:
 * `{ properties: { type, values: [{ type, values: [criteria] }] } }`. Behavioural criteria may name an event or an
 * action ("@action:key", resolved to its id when applied).
 *
 * The site creates person profiles only for identified visitors (`person_profiles: "identified_only"`), so cohorts
 * fill only once people are identified or PostHog processes persons for them; trends and funnels don't depend on it.
 */
import type { EventName } from "./query.ts"
import { actionRef } from "./query.ts"

type Criterion =
  | {
    readonly type: "behavioral"
    readonly value: "performed_event" | "performed_event_multiple"
    readonly event_type: "events" | "actions"
    readonly key: string
    readonly time_value: number
    readonly time_interval: "day"
    readonly operator?: "gte" | undefined
    readonly operator_value?: number | undefined
  }
  | {
    readonly type: "person"
    readonly key: `$${string}`
    readonly operator: "exact" | "icontains"
    readonly value: ReadonlyArray<string>
  }

export interface CohortDef {
  readonly key: string
  readonly name: string
  readonly description: string
  readonly filters: {
    readonly properties: {
      readonly type: "OR" | "AND"
      readonly values: ReadonlyArray<{ readonly type: "OR" | "AND"; readonly values: ReadonlyArray<Criterion> }>
    }
  }
}

const did = (event: EventName, days: number): Criterion => ({
  type: "behavioral",
  value: "performed_event",
  event_type: "events",
  key: event,
  time_value: days,
  time_interval: "day"
})

const didTimes = (event: EventName, times: number, days: number): Criterion => ({
  type: "behavioral",
  value: "performed_event_multiple",
  event_type: "events",
  key: event,
  operator: "gte",
  operator_value: times,
  time_value: days,
  time_interval: "day"
})

const didAction = (action: string, days: number): Criterion => ({
  type: "behavioral",
  value: "performed_event",
  event_type: "actions",
  key: actionRef(action),
  time_value: days,
  time_interval: "day"
})

const firstReferrer = (domains: ReadonlyArray<string>): Criterion => ({
  type: "person",
  key: "$initial_referring_domain",
  operator: "exact",
  value: domains
})

const anyOf = (criteria: ReadonlyArray<Criterion>): CohortDef["filters"] => ({
  properties: { type: "OR", values: [{ type: "OR", values: criteria }] }
})

export const cohorts: ReadonlyArray<CohortDef> = [
  {
    key: "docs_readers",
    name: "Docs readers",
    description: "Opened 3 or more docs pages in the last 30 days.",
    filters: anyOf([didTimes("docs_page_viewed", 3, 30)])
  },
  {
    key: "activated_developers",
    name: "Activated developers",
    description: "Copied code, a docs prompt, the setup prompt or the install command in the last 90 days.",
    filters: anyOf([didAction("developer_activation", 90)])
  },
  {
    key: "from_x",
    name: "First came from X",
    description: "First visit was referred by X (x.com, twitter.com, t.co).",
    filters: anyOf([firstReferrer(["x.com", "twitter.com", "t.co"])])
  },
  {
    key: "from_github",
    name: "First came from GitHub",
    description: "First visit was referred by GitHub.",
    filters: anyOf([firstReferrer(["github.com"])])
  },
  {
    key: "returning_visitors",
    name: "Returning visitors",
    description:
      "Viewed 5 or more pages in the last 30 days: a stand-in for returning visitors, since cohorts can't count sessions.",
    filters: anyOf([didTimes("$pageview", 5, 30)])
  },
  {
    key: "unhappy_docs_readers",
    name: "Unhappy docs readers",
    description: "Answered no to 'Was this page helpful?' in the last 30 days.",
    filters: anyOf([didAction("docs_unhelpful", 30)])
  },
  {
    key: "setup_prompt_copiers",
    name: "Setup prompt copiers",
    description: "Copied the agent setup prompt in the last 90 days.",
    filters: anyOf([did("setup_prompt_copied", 90)])
  }
]
