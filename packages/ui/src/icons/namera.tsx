import type { IconSvgElement } from "@hugeicons/react"

/*
 * Namera glyphs: our own nouns, drawn on Hugeicons' contract (24px grid, 1.5 stroke, round caps and joins, 2px
 * padding) so they sit beside the set unnoticed. They are icon data: render with `<Icon icon={GrantGlyph} />`.
 */

type Shape =
  | readonly ["path", { readonly d: string }]
  | readonly ["circle", {
    readonly cx: number
    readonly cy: number
    readonly r: number
  }]
  | readonly ["rect", {
    readonly x: number
    readonly y: number
    readonly width: number
    readonly height: number
    readonly rx: number
  }]

const stroke = { stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 1.5 } as const

const glyph = (...shapes: ReadonlyArray<Shape>): IconSvgElement =>
  shapes.map(([tag, attrs], i) => [tag, { ...attrs, ...stroke, key: String(i) }] as const)

const key: ReadonlyArray<Shape> = [
  ["circle", { cx: 9, cy: 15, r: 2.5 }],
  ["path", { d: "M10.8 13.2 15.8 8.2M14.2 9.8l1.5 1.5" }]
]

/** A key inside an opening ring: a session key, scoped and temporary. */
export const SessionKeyGlyph = glyph(
  ...key,
  ["path", { d: "M12 2.75A9.25 9.25 0 1 1 2.75 12" }],
  ["path", { d: "M2.75 8.5v.01M5.5 4.6v.01M8.5 3.1v.01" }]
)

/** A shield holding two switches: a policy's rules. */
export const PolicyGlyph = glyph(
  ["path", { d: "M12 3 19 6v5.2c0 4.3-2.9 7.8-7 9.8-4.1-2-7-5.5-7-9.8V6z" }],
  ["path", { d: "M8.5 10h3.5M15 10h.5M8.5 14.5h.5M12 14.5h3.5" }],
  ["circle", { cx: 13.5, cy: 10, r: 1.25 }],
  ["circle", { cx: 10.5, cy: 14.5, r: 1.25 }]
)

/** A ticket with a perforated stub: the grant token an agent carries. */
export const GrantGlyph = glyph(
  [
    "path",
    {
      d: "M4 7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5V10a2 2 0 0 0 0 4v2.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 16.5V14a2 2 0 0 0 0-4z"
    }
  ],
  ["path", { d: "M8 9.75h2.5M8 12h4.5M8 14.25h2.5M15.5 8.5v.5M15.5 11.75v.5M15.5 15v.5" }]
)

/** The session key, struck through: revoked. */
export const RevokeGlyph = glyph(
  ...key,
  ["circle", { cx: 12, cy: 12, r: 9.25 }],
  ["path", { d: "M5.5 5.5l13 13" }]
)

/** A fingerprint under an arch: a passkey. */
export const PasskeyGlyph = glyph(
  ["path", { d: "M4.5 9.5a8 8 0 0 1 15 0" }],
  ["path", { d: "M7 15.5V12a5 5 0 0 1 10 0v1.5" }],
  ["path", { d: "M10 20.5c1-1.4 2-3.3 2-6.5v-2" }],
  ["path", { d: "M14.6 20c.6-1.3 1-2.9 1.2-4.6" }],
  ["path", { d: "M9.5 12a2.5 2.5 0 0 1 5 0" }]
)

/** A small robot head: an agent acting on a grant. */
export const AgentGlyph = glyph(
  ["rect", { x: 4.5, y: 8, width: 15, height: 11.5, rx: 3.5 }],
  ["path", { d: "M12 8V5" }],
  ["circle", { cx: 12, cy: 3.75, r: 1.25 }],
  ["path", { d: "M9.5 12.75v1.5M14.5 12.75v1.5M2 13v2M22 13v2" }]
)
