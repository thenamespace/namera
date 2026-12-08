import { assert, describe, it } from "@effect/vitest"

import type { DashboardDef } from "../../posthog/dashboard.ts"
import { overlaps, planTiles, tilePatches } from "../../posthog/dashboard.ts"
import { ev, funnel, kpi, trend } from "../../posthog/query.ts"

const dashboard: DashboardDef = {
  key: "test",
  name: "Test",
  description: "A test dashboard.",
  sections: [
    {
      key: "numbers",
      title: "Key numbers",
      subtitle: "Against the previous period.",
      insights: [
        { key: "a", name: "A", description: "A.", query: kpi(ev("$pageview")) },
        { key: "b", name: "B", description: "B.", query: kpi(ev("$pageleave")) }
      ]
    },
    {
      key: "charts",
      title: "Charts",
      insights: [
        { key: "c", name: "C", description: "C.", query: trend({ series: [ev("$pageview")] }), size: { w: 8, h: 5 } },
        { key: "d", name: "D", description: "D.", query: funnel({ steps: [ev("$pageview"), ev("cta_clicked")] }) }
      ]
    }
  ]
}

describe("planTiles", () => {
  it("puts each section's header on its own row and wraps insights at 12 columns", () => {
    const positions = planTiles(dashboard).map((tile) => [tile.key, tile.position])

    assert.deepStrictEqual(positions, [
      ["numbers", { x: 0, y: 0, w: 12, h: 2 }],
      ["a", { x: 0, y: 2, w: 3, h: 3 }],
      ["b", { x: 3, y: 2, w: 3, h: 3 }],
      ["charts", { x: 0, y: 5, w: 12, h: 1 }],
      ["c", { x: 0, y: 6, w: 8, h: 5 }],
      ["d", { x: 0, y: 11, w: 6, h: 6 }]
    ])
    assert.deepStrictEqual(overlaps(planTiles(dashboard)), [])
  })

  it("finds overlapping tiles", () => {
    const tile = { kind: "text", body: "### X" } as const
    assert.deepStrictEqual(
      overlaps([
        { ...tile, key: "x", position: { x: 0, y: 0, w: 6, h: 2 } },
        { ...tile, key: "y", position: { x: 5, y: 1, w: 6, h: 2 } },
        { ...tile, key: "z", position: { x: 6, y: 0, w: 6, h: 1 } }
      ]),
      ["x x y"]
    )
  })
})

describe("tilePatches", () => {
  it("moves known tiles, creates missing headers and skips insights not on the dashboard yet", () => {
    const patches = tilePatches(planTiles(dashboard), [
      { id: 10, text: { body: "old" } },
      { id: 11, insight: { id: 100 } },
      { id: 12, insight: { id: 101 }, deleted: true }
    ], {
      insight: (key) => ({ a: 100, b: 101 } as Record<string, number>)[key],
      text: (key) => key === "numbers" ? 10 : undefined
    })

    assert.deepStrictEqual(patches.map((patch) => [patch.id, patch.text?.body, patch.layouts.xs.y]), [
      [10, "### Key numbers\n\nAgainst the previous period.", 0],
      [11, undefined, 1],
      [undefined, "### Charts", 3]
    ])
  })
})
