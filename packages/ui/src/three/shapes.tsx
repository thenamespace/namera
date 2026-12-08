import * as THREE from "three"
import { MARK_BARS, MARK_HEIGHT, MARK_MAIN, MARK_WIDTH } from "../components/brand/mark.tsx"

/* 2D silhouettes in a ~2-unit box, centred on the origin. Extruded by <Glyph>. */

function traceRoundedRect(path: THREE.Path, w: number, h: number, r: number, cx: number, cy: number): void {
  const x = cx - w / 2
  const y = cy - h / 2
  const k = Math.min(r, w / 2, h / 2)
  path.moveTo(x + k, y)
  path.lineTo(x + w - k, y)
  path.quadraticCurveTo(x + w, y, x + w, y + k)
  path.lineTo(x + w, y + h - k)
  path.quadraticCurveTo(x + w, y + h, x + w - k, y + h)
  path.lineTo(x + k, y + h)
  path.quadraticCurveTo(x, y + h, x, y + h - k)
  path.lineTo(x, y + k)
  path.quadraticCurveTo(x, y, x + k, y)
}

/** Rounded rectangle centred on (cx, cy). */
export function rrect(w: number, h: number, r: number, cx = 0, cy = 0): THREE.Shape {
  const shape = new THREE.Shape()
  traceRoundedRect(shape, w, h, r, cx, cy)
  return shape
}

export function circle(r: number, cx = 0, cy = 0): THREE.Shape {
  const shape = new THREE.Shape()
  shape.absarc(cx, cy, r, 0, Math.PI * 2, false)
  return shape
}

function circleHole(r: number, cx = 0, cy = 0): THREE.Path {
  const hole = new THREE.Path()
  hole.absarc(cx, cy, r, 0, Math.PI * 2, true)
  return hole
}

/** Key: ring head joined to a toothed shaft, as one outline. */
export function keyShape(): Array<THREE.Shape> {
  const R = 0.46
  const cx = -0.48
  const half = 0.11
  const a = Math.asin(half / R)
  const x1 = cx + R * Math.cos(a)
  const s = new THREE.Shape()
  s.moveTo(x1, half)
  s.lineTo(0.86, half)
  s.quadraticCurveTo(0.94, half, 0.94, 0.03)
  s.lineTo(0.94, -half)
  s.lineTo(0.86, -half)
  s.lineTo(0.86, -0.36)
  s.lineTo(0.68, -0.36)
  s.lineTo(0.68, -half)
  s.lineTo(0.52, -half)
  s.lineTo(0.52, -0.29)
  s.lineTo(0.37, -0.29)
  s.lineTo(0.37, -half)
  s.lineTo(x1, -half)
  s.absarc(cx, 0, R, -a, a, true)
  s.holes.push(circleHole(0.2, cx))
  return [s]
}

export function shieldShape(k = 1): Array<THREE.Shape> {
  const s = new THREE.Shape()
  s.moveTo(0, 0.86 * k)
  s.bezierCurveTo(0.28 * k, 0.72 * k, 0.5 * k, 0.68 * k, 0.72 * k, 0.68 * k)
  s.lineTo(0.72 * k, 0.04 * k)
  s.bezierCurveTo(0.72 * k, -0.46 * k, 0.36 * k, -0.74 * k, 0, -0.9 * k)
  s.bezierCurveTo(-0.36 * k, -0.74 * k, -0.72 * k, -0.46 * k, -0.72 * k, 0.04 * k)
  s.lineTo(-0.72 * k, 0.68 * k)
  s.bezierCurveTo(-0.5 * k, 0.68 * k, -0.28 * k, 0.72 * k, 0, 0.86 * k)
  return [s]
}

export function checkShape(): Array<THREE.Shape> {
  const s = new THREE.Shape()
  s.moveTo(-0.36, 0.02)
  s.lineTo(-0.1, -0.24)
  s.lineTo(0.38, 0.26)
  s.lineTo(0.27, 0.36)
  s.lineTo(-0.1, -0.02)
  s.lineTo(-0.25, 0.13)
  s.closePath()
  return [s]
}

export function ringShape(R = 0.78, r = 0.56): Array<THREE.Shape> {
  const s = circle(R)
  s.holes.push(circleHole(r))
  return [s]
}

/** Slash across the inside of a ring of inner radius r. */
export function slashShape(r = 0.56, w = 0.17): Array<THREE.Shape> {
  return [rrect(r * 2 + 0.02, w, w / 2)]
}

/** Padlock body with a keyhole: a circle with a tapering slot, drawn as one hole. */
export function lockBodyShape(): Array<THREE.Shape> {
  const s = rrect(1.36, 1.04, 0.22, 0, -0.3)
  const keyhole = new THREE.Path()
  keyhole.moveTo(-0.055, -0.27)
  keyhole.lineTo(-0.085, -0.52)
  keyhole.lineTo(0.085, -0.52)
  keyhole.lineTo(0.055, -0.27)
  keyhole.absarc(0, -0.19, 0.12, -Math.PI * 0.27, Math.PI * 1.27, false)
  keyhole.closePath()
  s.holes.push(keyhole)
  return [s]
}

/** Four-point spark: the agent. */
export function sparkShape(R = 0.92, pinch = 0.16): Array<THREE.Shape> {
  const s = new THREE.Shape()
  s.moveTo(0, R)
  for (let i = 1; i <= 4; i++) {
    const a = Math.PI / 2 - (i * Math.PI) / 2
    const mid = a + Math.PI / 4
    s.quadraticCurveTo(Math.cos(mid) * pinch, Math.sin(mid) * pinch, Math.cos(a) * R, Math.sin(a) * R)
  }
  return [s]
}

/** Ticket: rounded card with semicircle notches on both long sides and a perforation. */
export function ticketShape(w = 1.7, h = 1.08, r = 0.16, notch = 0.15): Array<THREE.Shape> {
  const x = -w / 2
  const y = -h / 2
  const nx = 0.28 // notch position from the left edge
  const s = new THREE.Shape()
  s.moveTo(x + r, y)
  s.lineTo(x + nx - notch, y)
  s.absarc(x + nx, y, notch, Math.PI, 0, true)
  s.lineTo(x + w - r, y)
  s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r)
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + nx + notch, y + h)
  s.absarc(x + nx, y + h, notch, 0, Math.PI, true)
  s.lineTo(x + r, y + h)
  s.quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r)
  s.quadraticCurveTo(x, y, x + r, y)
  for (let i = 0; i < 5; i++) s.holes.push(circleHole(0.028, x + nx, y + 0.3 + i * 0.12))
  return [s]
}

export function dropShape(): Array<THREE.Shape> {
  const s = new THREE.Shape()
  s.moveTo(0, 0.95)
  s.bezierCurveTo(0.18, 0.62, 0.66, 0.2, 0.66, -0.22)
  s.absarc(0, -0.22, 0.66, 0, -Math.PI, true)
  s.bezierCurveTo(-0.66, 0.2, -0.18, 0.62, 0, 0.95)
  return [s]
}

/** Code bracket: a thick chevron, `<` for dir 1 and `>` for dir -1. */
export function chevronShape(dir: 1 | -1 = 1, t = 0.17): Array<THREE.Shape> {
  const s = new THREE.Shape()
  const x0 = -0.36 * dir
  const x1 = 0.12 * dir
  s.moveTo(x1, 0.52)
  s.lineTo(x0, 0)
  s.lineTo(x1, -0.52)
  s.lineTo(x1 + t * dir * 0.9, -0.42)
  s.lineTo(x0 + t * dir * 1.25, 0)
  s.lineTo(x1 + t * dir * 0.9, 0.42)
  s.closePath()
  return [s]
}

export function slashBar(): Array<THREE.Shape> {
  const s = new THREE.Shape()
  s.moveTo(0.1, 0.62)
  s.lineTo(0.24, 0.62)
  s.lineTo(-0.1, -0.62)
  s.lineTo(-0.24, -0.62)
  s.closePath()
  return [s]
}

export function plugShape(): Array<THREE.Shape> {
  return [rrect(0.92, 0.78, 0.22, 0, 0.1), rrect(0.34, 0.5, 0.08, 0, -0.42)]
}

export interface MarkShapes {
  /** The comb. */
  readonly main: THREE.Shape
  /** The three left bars, then the small right square. */
  readonly bars: ReadonlyArray<THREE.Shape>
}

/** The Namera mark, parsed from its SVG paths, normalised to 1 unit tall. */
export function markShapes(): MarkShapes {
  const scale = 1 / MARK_HEIGHT
  const at = (x: number, y: number): readonly [number, number] => [
    (x - MARK_WIDTH / 2) * scale,
    (MARK_HEIGHT / 2 - y) * scale
  ]
  // The comb uses only absolute M, H, V and Z commands.
  const main = new THREE.Shape()
  let x = 0
  let y = 0
  let first = true
  for (const [, command, args = ""] of MARK_MAIN.matchAll(/([MHVZ])([^MHVZ]*)/g)) {
    const n = args.trim().split(/[\s,]+/).filter(Boolean).map(Number)
    if (command === "M") {
      x = n[0] ?? x
      y = n[1] ?? y
    } else if (command === "H") {
      x = n[0] ?? x
    } else if (command === "V") {
      y = n[0] ?? y
    } else {
      continue
    }
    const [px, py] = at(x, y)
    if (first) {
      main.moveTo(px, py)
      first = false
    } else {
      main.lineTo(px, py)
    }
  }
  main.closePath()
  const bars = MARK_BARS.map(([rx, ry, rw, rh]) => {
    const [ax, ay] = at(rx, ry)
    const [bx, by] = at(rx + rw, ry + rh)
    const s = new THREE.Shape()
    s.moveTo(ax, ay)
    s.lineTo(bx, ay)
    s.lineTo(bx, by)
    s.lineTo(ax, by)
    s.closePath()
    return s
  })
  return { main, bars }
}

/** Superellipse (squircle) of side `size`; n≈4.5 is close to Apple/Resend's ~60% corner smoothing. */
export function squircle(size = 2.5, n = 4.6, steps = 160): THREE.Shape {
  const s = new THREE.Shape()
  const a = size / 2
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2
    const c = Math.cos(t)
    const sn = Math.sin(t)
    const x = a * Math.sign(c) * Math.pow(Math.abs(c), 2 / n)
    const y = a * Math.sign(sn) * Math.pow(Math.abs(sn), 2 / n)
    if (i === 0) s.moveTo(x, y)
    else s.lineTo(x, y)
  }
  return s
}

/** Chain link: a stadium ring. */
export function linkShape(w = 1.1, h = 0.56, t = 0.15): Array<THREE.Shape> {
  const s = rrect(w, h, h / 2)
  const hole = new THREE.Path()
  traceRoundedRect(hole, w - t * 2, h - t * 2, (h - t * 2) / 2, 0, 0)
  s.holes.push(hole)
  return [s]
}

/** Annular arc with round caps, from angle a0 to a1 (radians, counter-clockwise). */
export function arcShape(r: number, w: number, a0: number, a1: number): THREE.Shape {
  const s = new THREE.Shape()
  s.absarc(0, 0, r + w / 2, a0, a1, false)
  s.absarc(Math.cos(a1) * r, Math.sin(a1) * r, w / 2, a1, a1 + Math.PI, false)
  s.absarc(0, 0, r - w / 2, a1, a0, true)
  s.absarc(Math.cos(a0) * r, Math.sin(a0) * r, w / 2, a0 + Math.PI, a0 + Math.PI * 2, false)
  return s
}

/** Speech bubble: rounded body with a tail at the lower left. */
export function bubbleShape(w = 1.62, h = 1.2, r = 0.42): Array<THREE.Shape> {
  const x = -w / 2
  const y = -h / 2 + 0.12
  const s = new THREE.Shape()
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r)
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + r, y + h)
  s.quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r)
  s.quadraticCurveTo(x, y, x + 0.18, y - 0.02)
  s.quadraticCurveTo(x + 0.06, y - 0.2, x - 0.02, y - 0.3)
  s.quadraticCurveTo(x + 0.3, y - 0.26, x + 0.5, y)
  s.closePath()
  return [s]
}

/** Fountain-pen nib pointing down, with a breather hole. */
export function nibShape(): Array<THREE.Shape> {
  const s = new THREE.Shape()
  s.moveTo(0, -0.92)
  s.bezierCurveTo(0.12, -0.6, 0.46, -0.2, 0.46, 0.18)
  s.lineTo(0.46, 0.5)
  s.quadraticCurveTo(0.46, 0.66, 0.3, 0.66)
  s.lineTo(-0.3, 0.66)
  s.quadraticCurveTo(-0.46, 0.66, -0.46, 0.5)
  s.lineTo(-0.46, 0.18)
  s.bezierCurveTo(-0.46, -0.2, -0.12, -0.6, 0, -0.92)
  s.holes.push(circleHole(0.1, 0, 0.1))
  return [s]
}
