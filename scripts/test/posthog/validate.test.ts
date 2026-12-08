import { assert, describe, it } from "@effect/vitest"

import type { DashboardDef, InsightDef } from "../../posthog/dashboard.ts"
import type { Plan } from "../../posthog/plan.ts"
import { plan } from "../../posthog/plan.ts"
import { act, ev, kpi, sql, trend, where } from "../../posthog/query.ts"
import { sqlEvents, validatePlan } from "../../posthog/validate.ts"

const counter: InsightDef = { key: "kpi", name: "Visitors", description: "Visitors.", query: kpi(ev("$pageview")) }

const withInsights = (...insights: ReadonlyArray<InsightDef>): Plan => {
  const dashboard: DashboardDef = {
    key: "test",
    name: "Test",
    description: "A test dashboard.",
    sections: [
      { key: "numbers", title: "Key numbers", insights: [counter] },
      { key: "more", title: "More", insights }
    ]
  }
  return { ...plan, dashboards: [dashboard] }
}

describe("validatePlan", () => {
  it("catches references to actions and cohorts the plan doesn't have", () => {
    const problems = validatePlan(withInsights({
      key: "bad_ref",
      name: "Bad reference",
      description: "Unknown action and cohort.",
      query: trend({ series: [act("nope")], where: [where.cohort("missing")] })
    }))

    assert.deepStrictEqual(problems, [
      "test/bad_ref: unknown cohort \"missing\"",
      "test/bad_ref: unknown action \"nope\""
    ])
  })

  it("catches cohorts referring to unknown actions", () => {
    const [cohort] = plan.cohorts
    const broken: Plan = {
      ...plan,
      cohorts: [{
        ...cohort!,
        filters: {
          properties: {
            type: "OR",
            values: [{
              type: "OR",
              values: [{
                type: "behavioral",
                value: "performed_event",
                event_type: "actions",
                key: "@action:gone",
                time_value: 30,
                time_interval: "day"
              }]
            }]
          }
        }
      }]
    }

    assert.include(validatePlan(broken), `cohort ${cohort!.key}: unknown action "gone"`)
  })

  it("catches SQL reading events outside the catalogue, or other apps' events", () => {
    const problems = validatePlan(withInsights(
      {
        key: "unknown_event",
        name: "Unknown event",
        description: "Reads an event nobody sends.",
        query: sql(
          "SELECT count() FROM events WHERE event IN ('docs_page_viewed', 'signup') AND properties.app = 'web' AND {filters}"
        )
      },
      {
        key: "unscoped",
        name: "Unscoped",
        description: "Reads every app's events.",
        query: sql("SELECT count() FROM events WHERE event = '$pageview'")
      }
    ))

    assert.deepStrictEqual(problems, [
      "test/unknown_event: SQL reads 'signup', which is not in the event catalogue",
      "test/unscoped: SQL must filter on properties.app = 'web'",
      "test/unscoped: SQL must use {filters} so the date range applies"
    ])
  })

  it("catches duplicate names, bad widths, a missing counter row and separators in copy", () => {
    const wide: InsightDef = { ...counter, key: "wide", size: { w: 13, h: 5 } }
    const problems = validatePlan(withInsights(wide))

    assert.include(problems, "duplicate insight name: Visitors")
    assert.include(problems, "test/wide: width 13 is not 1 to 12")
    assert.include(problems, "test/wide: leaves the 12-column grid")

    const noCounters: Plan = {
      ...plan,
      dashboards: [{
        key: "flat",
        name: "Flat · dashboard",
        description: "No counters.",
        sections: [{
          key: "trends",
          title: "Trends",
          insights: [{ ...counter, query: trend({ series: [ev("$pageview")] }) }]
        }]
      }]
    }
    assert.includeMembers([...validatePlan(noCounters)], [
      "flat: the first section must be a row of counters",
      "\"·\" in copy: Flat · dashboard"
    ])
  })
})

describe("sqlEvents", () => {
  it("reads single events and IN lists", () => {
    assert.deepStrictEqual(
      sqlEvents("WHERE event = 'route_error' OR event IN ('$pageview', '$pageleave') AND x = 'web'"),
      ["route_error", "$pageview", "$pageleave"]
    )
  })
})
