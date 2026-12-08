/*
 * Everything the command provisions, and how objects are marked as this command's own: a "Namera: " name prefix and a
 * "[namera-web]" description prefix, so a PostHog project shared with other apps is safe to apply to.
 */
import type { ActionDef } from "./actions.ts"
import { actions } from "./actions.ts"
import type { CohortDef } from "./cohorts.ts"
import { cohorts } from "./cohorts.ts"
import type { DashboardDef } from "./dashboard.ts"
import { insightsOf, planTiles } from "./dashboard.ts"
import { acquisition } from "./dashboards/acquisition.ts"
import { agents } from "./dashboards/agents.ts"
import { content } from "./dashboards/content.ts"
import { docs } from "./dashboards/docs.ts"
import { executive } from "./dashboards/executive.ts"
import { landing } from "./dashboards/landing.ts"
import { quality } from "./dashboards/quality.ts"

export interface Plan {
  readonly actions: ReadonlyArray<ActionDef>
  readonly cohorts: ReadonlyArray<CohortDef>
  readonly dashboards: ReadonlyArray<DashboardDef>
}

export const plan: Plan = {
  actions,
  cohorts,
  dashboards: [executive, landing, acquisition, docs, agents, content, quality]
}

export const NAME_PREFIX = "Namera: "
export const DESCRIPTION_PREFIX = "[namera-web]"

export const ownedName = (name: string): string => `${NAME_PREFIX}${name}`
export const ownedDescription = (description: string): string => `${DESCRIPTION_PREFIX} ${description}`

/** Whether an object PostHog returned is this command's: its description starts with the prefix. */
export const isOwned = (row: { readonly description?: unknown }): boolean =>
  typeof row.description === "string" && row.description.startsWith(DESCRIPTION_PREFIX)

/** The plan as written to `.out/plan.json`: names as applied, and each dashboard's tiles placed. */
export const planDocument = (selected: Plan) => ({
  actions: selected.actions.map((action) => ({ ...action, name: ownedName(action.name) })),
  cohorts: selected.cohorts.map((cohort) => ({ ...cohort, name: ownedName(cohort.name) })),
  dashboards: selected.dashboards.map((dashboard) => ({
    key: dashboard.key,
    name: ownedName(dashboard.name),
    description: ownedDescription(dashboard.description),
    pinned: dashboard.pinned ?? false,
    tiles: planTiles(dashboard).map((tile) =>
      tile.kind === "text"
        ? tile
        : {
          kind: tile.kind,
          key: tile.key,
          position: tile.position,
          name: ownedName(tile.insight.name),
          description: ownedDescription(tile.insight.description),
          query: tile.insight.query
        }
    )
  }))
})

/** One line per object kind and per dashboard, for the terminal. */
export const planSummary = (selected: Plan): ReadonlyArray<string> => {
  const insights = selected.dashboards.reduce((sum, dashboard) => sum + insightsOf(dashboard).length, 0)
  return [
    `${selected.actions.length} actions, ${selected.cohorts.length} cohorts, ${selected.dashboards.length} dashboards, ` +
    `${insights} insights`,
    ...selected.dashboards.map((dashboard) =>
      `  ${ownedName(dashboard.name).padEnd(40)} ${dashboard.sections.length} sections, ` +
      `${insightsOf(dashboard).length} insights`
    )
  ]
}

/** `plan` with only the dashboard `key`; `undefined` when no dashboard has that key. */
export const selectDashboard = (selected: Plan, key: string | undefined): Plan | undefined => {
  if (key === undefined) return selected
  const dashboards = selected.dashboards.filter((dashboard) => dashboard.key === key)
  return dashboards.length === 0 ? undefined : { ...selected, dashboards }
}
