import { assert, describe, it } from "@effect/vitest"

import { insightsOf, planTiles } from "../../posthog/dashboard.ts"
import { isOwned, ownedDescription, ownedName, plan, planDocument, selectDashboard } from "../../posthog/plan.ts"
import { onWeb } from "../../posthog/query.ts"
import { validatePlan } from "../../posthog/validate.ts"

describe("plan", () => {
  it("validates cleanly", () => {
    assert.deepStrictEqual(validatePlan(plan), [])
  })

  it("opens every dashboard with a header, then a row of 3 by 3 counters", () => {
    for (const dashboard of plan.dashboards) {
      const [header, ...rest] = planTiles(dashboard)
      const counters = dashboard.sections[0]?.insights ?? []
      assert.strictEqual(header?.kind, "text", dashboard.key)
      assert.isAbove(counters.length, 0, dashboard.key)
      for (const tile of rest.slice(0, counters.length)) {
        assert.strictEqual(tile.kind, "insight", `${dashboard.key}/${tile.key}`)
        assert.deepInclude(tile.position, { w: 3, h: 3 }, `${dashboard.key}/${tile.key}`)
      }
    }
  })

  it("lays every tile inside the grid, headers full width on their own row", () => {
    for (const dashboard of plan.dashboards) {
      const tiles = planTiles(dashboard)
      for (const tile of tiles) assert.isAtMost(tile.position.x + tile.position.w, 12, `${dashboard.key}/${tile.key}`)
      for (const header of tiles.filter((tile) => tile.kind === "text")) {
        assert.deepInclude(header.position, { x: 0, w: 12 })
      }
      assert.strictEqual(tiles.filter((tile) => tile.kind === "insight").length, insightsOf(dashboard).length)
    }
  })

  it("reads only the site's events, without test accounts", () => {
    for (const dashboard of plan.dashboards) {
      for (const insight of insightsOf(dashboard)) {
        const where = `${dashboard.key}/${insight.key}`
        const source = insight.query.source
        if (insight.query.kind === "DataVisualizationNode") {
          assert.deepInclude(source["filters"], { filterTestAccounts: true }, where)
          continue
        }
        assert.strictEqual(source["filterTestAccounts"], true, where)
        assert.deepStrictEqual((source["properties"] as ReadonlyArray<unknown>)[0], onWeb, where)
      }
    }
  })

  it("pins only the executive overview", () => {
    assert.deepStrictEqual(plan.dashboards.filter((dashboard) => dashboard.pinned === true).map((d) => d.key), [
      "executive"
    ])
  })

  it("marks every object it writes as this command's", () => {
    const document = planDocument(plan)
    const names = [
      ...document.actions.map((action) => action.name),
      ...document.cohorts.map((cohort) => cohort.name),
      ...document.dashboards.map((dashboard) => dashboard.name)
    ]

    for (const name of names) assert.match(name, /^Namera: /)
    assert.isTrue(isOwned({ description: ownedDescription("Visitors.") }))
    assert.isFalse(isOwned({ description: "Visitors." }))
    assert.isFalse(isOwned({}))
    assert.strictEqual(ownedName("Docs"), "Namera: Docs")
  })

  it("selects one dashboard by key", () => {
    assert.deepStrictEqual(selectDashboard(plan, "docs")?.dashboards.map((dashboard) => dashboard.key), ["docs"])
    assert.strictEqual(selectDashboard(plan, undefined), plan)
    assert.isUndefined(selectDashboard(plan, "nope"))
  })
})
