import type { ChartCurve } from "@tanstack/charts"

type Point = readonly [number, number]

/** Monotone cubic path through the points (Fritsch–Carlson tangents), so a curve never overshoots the data. */
const monotonePath = (points: ReadonlyArray<Point>, move: boolean): string => {
  const n = points.length
  if (n === 0) return ""
  const [x0, y0] = points[0]!
  const start = `${move ? "M" : "L"}${x0},${y0}`
  if (n === 1) return start

  const slopes: Array<number> = []
  for (let i = 0; i < n - 1; i++) {
    const [ax, ay] = points[i]!
    const [bx, by] = points[i + 1]!
    slopes.push(bx === ax ? 0 : (by - ay) / (bx - ax))
  }
  const tangents: Array<number> = [slopes[0]!]
  for (let i = 1; i < n - 1; i++) {
    const before = slopes[i - 1]!
    const after = slopes[i]!
    tangents.push(before * after <= 0 ? 0 : (before + after) / 2)
  }
  tangents.push(slopes[n - 2]!)

  let path = start
  for (let i = 0; i < n - 1; i++) {
    const [ax, ay] = points[i]!
    const [bx, by] = points[i + 1]!
    const h = (bx - ax) / 3
    path += `C${ax + h},${ay + tangents[i]! * h} ${bx - h},${by - tangents[i + 1]! * h} ${bx},${by}`
  }
  return path
}

/** The brand's chart curve: smooth, but never above a peak or below a trough. */
export const monotoneCurve: ChartCurve = {
  line: (points) => monotonePath(points, true),
  area: (top, bottom) => `${monotonePath(top, true)}${monotonePath([...bottom].reverse(), false)}Z`
}
