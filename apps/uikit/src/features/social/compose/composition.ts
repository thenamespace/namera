/*
 * A composition: everything that makes one charcoal social image, as plain data, so it can be edited, saved as a
 * preset, randomised and shared in a URL. Sizes are artboard px at the 1200 × 630 reference size and scale with the
 * format (see `unitOf`); positions are percentages of the artboard, so one composition fits every format.
 */

export type Layout =
  | "object-right"
  | "object-left"
  | "centered"
  | "headline"
  | "number"
  | "interface"
  | "person"
  | "split"

export type Align = "left" | "center" | "right"

export interface TextSettings {
  readonly eyebrowOn: boolean
  readonly eyebrow: string
  /** Line breaks are kept; wrap a word in *asterisks* to set it in italic. */
  readonly title: string
  readonly subtitle: string
  /** The big figure for the number layout. */
  readonly figure: string
  /** A square photo URL for the person layout; empty shows the Namera mark. */
  readonly avatar: string
  readonly font: "serif" | "sans"
  readonly size: number
  readonly weight: number
  readonly leading: number
  readonly align: Align
  /** Max width of the text block, % of the artboard width. */
  readonly width: number
  /** Nudges, % of the artboard. */
  readonly dx: number
  readonly dy: number
  /** White falling to grey, as light lands on lettering; off is flat white. */
  readonly lit: boolean
}

export interface ObjectSettings {
  /** An id from ART_OBJECTS; empty for none. */
  readonly id: string
  /** Height as a share of the artboard height. */
  readonly size: number
  readonly dx: number
  readonly dy: number
  readonly rotate: number
  readonly opacity: number
  /** Pushes the object part way off the nearest edge. */
  readonly bleed: boolean
  readonly mirror: boolean
}

export interface BackdropSettings {
  /** A generative surface's still (`SURFACES`) under everything else; empty for none. */
  readonly surface: string
  readonly surfaceOpacity: number
  /** An id from ART_FIELDS; empty for none. */
  readonly field: string
  readonly fieldOpacity: number
  readonly fieldScale: number
  /** Focal point of the field, % of the still. */
  readonly fieldX: number
  readonly fieldY: number
  /** Depth-of-field blur, px. */
  readonly blur: number
  readonly vignette: number
  readonly beam: boolean
  readonly beamAngle: number
  /** Where the beam falls, % of the width. */
  readonly beamX: number
  readonly beamStrength: number
  readonly grain: number
  /** Lightness of the charcoal ground, %. */
  readonly tone: number
  /** Stepped hairlines with lit ticks, drawn from `seed`. */
  readonly steps: boolean
  readonly seed: number
}

/** An overlay's centre, % of the artboard, and its scale. */
export interface Placement {
  readonly on: boolean
  readonly x: number
  readonly y: number
  readonly scale: number
}

export interface UiSettings {
  readonly code: Placement & { readonly file: string; readonly text: string }
  /** One node per line; a leading ~ fades the node out. */
  readonly diagram: Placement & { readonly nodes: string; readonly direction: "row" | "column" }
  /** `Label: value` lines become the window's stat tiles. */
  readonly window: Placement & { readonly title: string; readonly stats: string }
  /** One chip per line. */
  readonly chips: Placement & { readonly items: string; readonly mono: boolean }
  readonly logo: Placement
  readonly footer: { readonly on: boolean; readonly left: string; readonly right: string }
}

export interface Composition {
  readonly layout: Layout
  readonly text: TextSettings
  readonly object: ObjectSettings
  readonly backdrop: BackdropSettings
  readonly ui: UiSettings
}

export const LAYOUTS: ReadonlyArray<readonly [Layout, string]> = [
  ["object-right", "Object right"],
  ["object-left", "Object left"],
  ["centered", "Centered"],
  ["headline", "Headline"],
  ["number", "Big number"],
  ["interface", "Interface"],
  ["person", "Person"],
  ["split", "Split with UI"]
]

/** Layouts that draw the 3D object. */
export const OBJECT_LAYOUTS: ReadonlyArray<Layout> = ["object-right", "object-left", "centered"]

export const DEFAULT_COMPOSITION: Composition = {
  layout: "object-right",
  text: {
    eyebrowOn: true,
    eyebrow: "Product",
    title: "Agents need *permissions*,\nnot private keys",
    subtitle: "",
    figure: "10,000",
    avatar: "",
    font: "serif",
    size: 72,
    weight: 400,
    leading: 1.04,
    align: "left",
    width: 50,
    dx: 0,
    dy: 0,
    lit: true
  },
  object: { id: "shield", size: 0.92, dx: 0, dy: 0, rotate: 0, opacity: 1, bleed: false, mirror: false },
  backdrop: {
    surface: "",
    surfaceOpacity: 1,
    field: "",
    fieldOpacity: 0.7,
    fieldScale: 1.1,
    fieldX: 50,
    fieldY: 50,
    blur: 0,
    vignette: 0.65,
    beam: true,
    beamAngle: 24,
    beamX: 52,
    beamStrength: 0.6,
    grain: 0.12,
    tone: 3.5,
    steps: false,
    seed: 7
  },
  ui: {
    code: {
      on: false,
      x: 74,
      y: 52,
      scale: 0.9,
      file: "agent.ts",
      text: `const account = await Grant.toAccount(client, {
  grant: Grant.parse(token),
  signer: agentKey,
})`
    },
    diagram: {
      on: false,
      x: 72,
      y: 50,
      scale: 1,
      nodes: "Owner\nGrant\nAgent\n~Chain",
      direction: "column"
    },
    window: {
      on: false,
      x: 80,
      y: 58,
      scale: 1.1,
      title: "Session 0x4f2a",
      stats: "Spent today: 182 USDC\nCalls: 1,672\nExpires: 6 d"
    },
    chips: { on: false, x: 50, y: 84, scale: 1, items: "Spend cap\nRate limit\nExpiry", mono: false },
    logo: { on: false, x: 12, y: 12, scale: 1 },
    footer: { on: false, left: "namera.ai", right: "" }
  }
}

/** The alignment a layout reads best with: centred layouts centre their text. */
const alignFor = (layout: Layout): Align =>
  layout === "centered" || layout === "headline" || layout === "number" || layout === "person" ? "center" : "left"

/**
 * Switches layout so the result never lands empty or crowded: interface turns the window on, split the code card
 * (placed for the format's shape); leaving them turns those off again; the object resizes for centred or side use.
 */
export function withLayout(composition: Composition, layout: Layout, tall: boolean): Composition {
  const previous = composition.layout
  let ui = composition.ui
  if (previous === "interface" && layout !== "interface") ui = { ...ui, window: { ...ui.window, on: false } }
  if (previous === "split" && layout !== "split") {
    ui = { ...ui, code: { ...ui.code, on: false }, diagram: { ...ui.diagram, on: false } }
  }
  if (layout === "interface" && !ui.window.on) {
    ui = { ...ui, window: { ...ui.window, on: true, ...(tall ? { x: 62, y: 70 } : { x: 80, y: 58 }) } }
  }
  if (layout === "split" && !ui.code.on && !ui.diagram.on && !ui.window.on) {
    ui = { ...ui, code: { ...ui.code, on: true, ...(tall ? { x: 50, y: 66 } : { x: 74, y: 52 }) } }
  }
  const object = layout === "centered" ?
    { ...composition.object, size: Math.min(composition.object.size, 0.5) } :
    previous === "centered" && OBJECT_LAYOUTS.includes(layout) ?
    { ...composition.object, size: Math.max(composition.object.size, 0.86) } :
    composition.object
  return { ...composition, layout, object, ui, text: { ...composition.text, align: alignFor(layout) } }
}

type Patch<T> = { readonly [K in keyof T]?: T[K] extends string | number | boolean ? T[K] : Patch<T[K]> }
export type CompositionPatch = Patch<Composition>

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value)

/**
 * Lays a patch over a base, key by key. Values of the wrong type are dropped, so a stale or hand-edited share link
 * still opens.
 */
function merge<T>(base: T, patch: unknown): T {
  if (!isRecord(base) || !isRecord(patch)) return base
  const out: Record<string, unknown> = { ...base }
  for (const [key, value] of Object.entries(patch)) {
    if (!(key in base)) continue
    const current = base[key]
    if (isRecord(current)) out[key] = merge(current, value)
    else if (typeof value === typeof current) out[key] = value
  }
  return out as T
}

/** A full composition from the defaults and a partial one; a layout brings its alignment unless the patch sets one. */
export function compose(patch: CompositionPatch): Composition {
  const composition = merge(DEFAULT_COMPOSITION, patch)
  if (patch.layout === undefined || patch.text?.align !== undefined) return composition
  return { ...composition, text: { ...composition.text, align: alignFor(patch.layout) } }
}

const toBase64Url = (text: string) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(text))).replace(/\+/g, "-").replace(/\//g, "_").replace(
    /=+$/,
    ""
  )

const fromBase64Url = (text: string) =>
  new TextDecoder().decode(
    Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), (char) => char.charCodeAt(0))
  )

/** Only what differs from the defaults goes into a link, so links stay short. */
function diff(base: unknown, value: unknown): unknown {
  if (!isRecord(base) || !isRecord(value)) return base === value ? undefined : value
  const out: Record<string, unknown> = {}
  for (const [key, next] of Object.entries(value)) {
    const changed = diff(base[key], next)
    if (changed !== undefined) out[key] = changed
  }
  return Object.keys(out).length === 0 ? undefined : out
}

export const encodeComposition = (composition: Composition) =>
  toBase64Url(JSON.stringify(diff(DEFAULT_COMPOSITION, composition) ?? {}))

/** A composition from a link's `d` parameter, or undefined when it does not parse. */
export function decodeComposition(encoded: string): Composition | undefined {
  try {
    return merge(DEFAULT_COMPOSITION, JSON.parse(fromBase64Url(encoded)))
  } catch {
    return undefined
  }
}

/** Artboard px per reference px: the 1200 × 630 reference grows with area, held back on short or narrow formats. */
export const unitOf = (w: number, h: number) => Math.min(Math.sqrt((w * h) / (1200 * 630)), h / 472, w / 900)
