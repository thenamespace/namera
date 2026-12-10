// CI slows down quietly: a run time budget, checked against recent runs, makes it fail instead.

/** A finished workflow run, as `gh run list --json createdAt,updatedAt` gives it. */
export interface Run {
  readonly createdAt: string
  readonly updatedAt: string
}

/** The `p`th percentile (0 to 100) of `values`, nearest rank. */
export const percentile = (values: ReadonlyArray<number>, p: number): number => {
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.max(0, Math.ceil((p / 100) * sorted.length) - 1)]!
}

const minutes = (ms: number) => `${(ms / 60_000).toFixed(1)} min`

/** The budget lines `runs` break: their wall time's p50 and p95, against the limits in minutes. */
export const overBudget = (
  runs: ReadonlyArray<Run>,
  budget: { readonly p50: number; readonly p95: number }
): ReadonlyArray<string> => {
  if (runs.length === 0) return ["no successful runs to measure"]
  const walls = runs.map((run) => Date.parse(run.updatedAt) - Date.parse(run.createdAt))
  return [
    ["p50", percentile(walls, 50), budget.p50] as const,
    ["p95", percentile(walls, 95), budget.p95] as const
  ].flatMap(([name, wall, limit]) =>
    wall > limit * 60_000 ? [`${name} wall time ${minutes(wall)} is over the ${limit} min budget`] : []
  )
}
