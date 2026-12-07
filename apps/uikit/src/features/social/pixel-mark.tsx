/*
 * The mark redrawn on the pixel grid for favicons and tiny app icons. The mark is seven equal rows: arms on rows
 * 0 2 4 6, left bars on rows 1 3 5, a full-height spine, a notch column cut at row 3 and the dot pushed out to its
 * right. Each size picks whole-pixel row heights and column widths.
 */
export type PixelSize = 16 | 32 | 48

interface PixelGrid {
  readonly row: number
  /** Widths of the left bars, arms, spine, notch column and dot. */
  readonly cols: readonly [number, number, number, number, number]
  readonly x: number
  readonly y: number
  readonly radius: number
}

const GRIDS: Record<PixelSize, PixelGrid> = {
  16: { row: 2, cols: [4, 4, 3, 2, 2], x: 0, y: 1, radius: 3 },
  32: { row: 3, cols: [7, 7, 5, 3, 3], x: 4, y: 5, radius: 7 },
  48: { row: 4, cols: [10, 10, 6, 4, 4], x: 7, y: 10, radius: 10 }
}

type Rect = readonly [x: number, y: number, width: number, height: number]

function markRects({ row, cols: [bar, arm, spine, notch, dot], x, y }: PixelGrid): ReadonlyArray<Rect> {
  const left = [x, x + bar, x + bar + arm, x + bar + arm + spine, x + bar + arm + spine + notch] as const
  const top = (i: number) => y + i * row
  return [
    ...[1, 3, 5].map((i): Rect => [left[0], top(i), bar, row]),
    ...[0, 2, 4, 6].map((i): Rect => [left[1], top(i), arm, row]),
    [left[2], top(0), spine, row * 7],
    [left[3], top(0), notch, row * 3],
    [left[3], top(4), notch, row * 3],
    [left[4], top(3), dot, row]
  ]
}

/** The pixel-hinted favicon at `px`. `scale` magnifies it without smoothing; `grid` draws the pixel grid. */
export function PixelFavicon(
  { px, scale = 1, grid = false }: { readonly px: PixelSize; readonly scale?: number; readonly grid?: boolean }
) {
  const g = GRIDS[px]
  return (
    <svg
      viewBox={`0 0 ${px} ${px}`}
      width={px * scale}
      height={px * scale}
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="block"
    >
      <rect width={px} height={px} rx={g.radius} fill="#000" shapeRendering="geometricPrecision" />
      <rect
        x="0.25"
        y="0.25"
        width={px - 0.5}
        height={px - 0.5}
        rx={g.radius}
        fill="none"
        stroke="rgb(255 255 255 / 0.16)"
        strokeWidth="0.5"
        shapeRendering="geometricPrecision"
      />
      <g fill="#f2f2f3">
        {markRects(g).map(([x, y, w, h]) => <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} />)}
      </g>
      {grid && (
        <g stroke="rgb(74 163 255 / 0.35)" strokeWidth={1 / scale}>
          {Array.from({ length: px + 1 }, (_, i) => (
            <g key={i}>
              <line x1={i} y1="0" x2={i} y2={px} />
              <line x1="0" y1={i} x2={px} y2={i} />
            </g>
          ))}
        </g>
      )}
    </svg>
  )
}
