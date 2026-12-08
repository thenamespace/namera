/*
 * Dashboards as data, and their layout on PostHog's 12-column grid: each section is a full-width markdown header tile
 * followed by its insights, packed left to right in rows. Sizes default by chart type so a dashboard reads as a row of
 * counters, then charts, then tables.
 */
import type { Display, Query } from "./query.ts"

export interface Size {
  readonly w: number
  readonly h: number
}

export interface InsightDef {
  /** Stable within its dashboard; changing it makes a new insight. */
  readonly key: string
  readonly name: string
  readonly description: string
  readonly query: Query
  readonly size?: Size | undefined
}

export interface SectionDef {
  /** Stable id of the section's header tile. */
  readonly key: string
  readonly title: string
  readonly subtitle?: string | undefined
  readonly insights: ReadonlyArray<InsightDef>
}

export interface DashboardDef {
  readonly key: string
  readonly name: string
  readonly description: string
  readonly pinned?: boolean | undefined
  readonly sections: ReadonlyArray<SectionDef>
}

export interface TilePosition {
  readonly x: number
  readonly y: number
  readonly w: number
  readonly h: number
}

export type PlannedTile =
  | { readonly kind: "text"; readonly key: string; readonly body: string; readonly position: TilePosition }
  | { readonly kind: "insight"; readonly key: string; readonly insight: InsightDef; readonly position: TilePosition }

export const wide: Size = { w: 12, h: 6 }
export const half: Size = { w: 6, h: 6 }
export const third: Size = { w: 4, h: 5 }
export const counter: Size = { w: 3, h: 3 }

/** The tile size a query gets when its insight sets none. */
export const defaultSize = (query: Query): Size => {
  if (query.kind === "DataVisualizationNode") {
    if (query.display === "BoldNumber") return counter
    return query.display === "ActionsTable" ? half : { w: 6, h: 5 }
  }
  const source = query.source as { readonly kind: string; readonly trendsFilter?: { readonly display?: Display } }
  switch (source.kind) {
    case "TrendsQuery": {
      const display = source.trendsFilter?.display
      if (display === "BoldNumber") return counter
      if (display === "ActionsPie" || display === "ActionsBarValue") return third
      if (display === "ActionsTable" || display === "WorldMap") return half
      return { w: 6, h: 5 }
    }
    case "FunnelsQuery":
      return half
    case "RetentionQuery":
      return wide
    case "PathsQuery":
      return { w: 12, h: 8 }
    default:
      return { w: 6, h: 5 }
  }
}

export const insightsOf = (dashboard: DashboardDef): ReadonlyArray<InsightDef> =>
  dashboard.sections.flatMap((section) => section.insights)

/** The markdown of a section's header tile. */
export const headerBody = (section: SectionDef): string =>
  section.subtitle === undefined ? `### ${section.title}` : `### ${section.title}\n\n${section.subtitle}`

/** Every tile of `dashboard` in order, placed: sections start on a new row, insights wrap at 12 columns. */
export const planTiles = (dashboard: DashboardDef): ReadonlyArray<PlannedTile> => {
  const tiles: Array<PlannedTile> = []
  let y = 0
  for (const section of dashboard.sections) {
    const headerHeight = section.subtitle === undefined ? 1 : 2
    tiles.push({
      kind: "text",
      key: section.key,
      body: headerBody(section),
      position: { x: 0, y, w: 12, h: headerHeight }
    })
    y += headerHeight

    let x = 0
    let rowHeight = 0
    for (const insight of section.insights) {
      const { h, w } = insight.size ?? defaultSize(insight.query)
      if (x + w > 12) {
        x = 0
        y += rowHeight
        rowHeight = 0
      }
      tiles.push({ kind: "insight", key: insight.key, insight, position: { x, y, w, h } })
      x += w
      rowHeight = Math.max(rowHeight, h)
    }
    y += rowHeight
  }
  return tiles
}

/** Pairs of tiles whose rectangles intersect, as "a x b". */
export const overlaps = (tiles: ReadonlyArray<PlannedTile>): ReadonlyArray<string> =>
  tiles.flatMap((a, index) =>
    tiles.slice(index + 1).flatMap((b) => {
      const p = a.position
      const q = b.position
      const intersect = p.x < q.x + q.w && q.x < p.x + p.w && p.y < q.y + q.h && q.y < p.y + p.h
      return intersect ? [`${a.key} x ${b.key}`] : []
    })
  )

/** A tile as PostHog's dashboard API returns it. */
export interface LiveTile {
  readonly id: number
  readonly insight?: { readonly id: number } | null | undefined
  readonly text?: { readonly body: string } | null | undefined
  readonly deleted?: boolean | null | undefined
}

/** One entry of a dashboard PATCH's `tiles`: an existing tile moved (and its text set), or a new header tile. */
export interface TilePatch {
  readonly id?: number | undefined
  readonly layouts: { readonly sm: TilePosition; readonly xs: TilePosition }
  readonly text?: { readonly body: string } | undefined
}

/**
 * The tile changes that make a dashboard's live tiles match `planned`. Insight tiles are found by their insight's id,
 * header tiles by the id stored for them; a header without one is created. Phones (xs) get one column in plan order.
 * Insights not yet on the dashboard are left out: PostHog adds their tile when the insight is saved to it.
 */
export const tilePatches = (
  planned: ReadonlyArray<PlannedTile>,
  live: ReadonlyArray<LiveTile>,
  ids: {
    readonly insight: (key: string) => number | undefined
    readonly text: (key: string) => number | undefined
  }
): ReadonlyArray<TilePatch> =>
  planned.flatMap((tile, index): ReadonlyArray<TilePatch> => {
    const layouts = { sm: tile.position, xs: { x: 0, y: index, w: 1, h: tile.position.h } }
    const current = live.filter((each) => each.deleted !== true)
    if (tile.kind === "insight") {
      const insightId = ids.insight(tile.key)
      const existing = current.find((each) => insightId !== undefined && each.insight?.id === insightId)
      return existing === undefined ? [] : [{ id: existing.id, layouts }]
    }
    const textId = ids.text(tile.key)
    const existing = current.find((each) => textId !== undefined && each.id === textId && each.text != null)
    return [{ id: existing?.id, layouts, text: { body: tile.body } }]
  })
