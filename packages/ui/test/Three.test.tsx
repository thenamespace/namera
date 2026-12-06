import { describe, expect, it } from "@effect/vitest"
import { OBJECT_KINDS, OBJECTS } from "@namera-ai/ui/three/objects"
import { stackTimeline } from "@namera-ai/ui/three/permission-stack"
import {
  arcShape,
  bubbleShape,
  checkShape,
  chevronShape,
  dropShape,
  keyShape,
  linkShape,
  lockBodyShape,
  markShapes,
  nibShape,
  plugShape,
  ringShape,
  shieldShape,
  slashBar,
  sparkShape,
  squircle,
  ticketShape
} from "@namera-ai/ui/three/shapes"
import * as THREE from "three"

const isClosed = (path: THREE.Path) => {
  const points = path.getPoints(24)
  const first = points[0]
  const last = points.at(-1)
  return first !== undefined && last !== undefined && first.distanceTo(last) < 1e-6
}

const SHAPES: ReadonlyArray<readonly [name: string, shapes: Array<THREE.Shape>, holes: number]> = [
  ["key", keyShape(), 1],
  ["shield", shieldShape(), 0],
  ["check", checkShape(), 0],
  ["ring", ringShape(), 1],
  ["lock body", lockBodyShape(), 1],
  ["spark", sparkShape(), 0],
  ["ticket", ticketShape(), 5],
  ["drop", dropShape(), 0],
  ["chevron <", chevronShape(1), 0],
  ["chevron >", chevronShape(-1), 0],
  ["slash bar", slashBar(), 0],
  ["plug", plugShape(), 0],
  ["link", linkShape(), 1],
  ["bubble", bubbleShape(), 0],
  ["nib", nibShape(), 1],
  ["arc", [arcShape(0.5, 0.1, 0, Math.PI)], 0],
  ["squircle", [squircle()], 0]
]

describe("three/shapes", () => {
  for (const [name, shapes, holes] of SHAPES) {
    it(`${name}: closed outline with ${holes} closed hole(s)`, () => {
      expect(shapes.length).toBeGreaterThan(0)
      for (const shape of shapes) expect(isClosed(shape)).toBe(true)
      const allHoles = shapes.flatMap((shape) => shape.holes)
      expect(allHoles).toHaveLength(holes)
      for (const hole of allHoles) expect(isClosed(hole)).toBe(true)
    })
  }

  it("ring holes wind opposite to their outline, so they extrude as holes", () => {
    const [ring] = ringShape()
    const hole = ring?.holes[0]
    expect(
      ring && hole && THREE.ShapeUtils.isClockWise(ring.getPoints()) !== THREE.ShapeUtils.isClockWise(hole.getPoints())
    )
      .toBe(true)
  })

  it("markShapes: the comb and four bars, one unit tall and centred", () => {
    const { bars, main } = markShapes()
    expect(bars).toHaveLength(4)
    const box = new THREE.Box2().setFromPoints([main, ...bars].flatMap((shape) => shape.getPoints()))
    expect(box.max.y - box.min.y).toBeCloseTo(1, 3)
    expect(box.max.x + box.min.x).toBeCloseTo(0, 3)
    expect(isClosed(main)).toBe(true)
    // The lit square sits on the right of the comb.
    const dot = new THREE.Box2().setFromPoints(bars[3]?.getPoints() ?? [])
    expect(dot.min.x).toBeGreaterThan(0.35)
  })
})

describe("three/objects", () => {
  it("registers every kind with a component, a name and a hex tint", () => {
    expect(Object.keys(OBJECTS).sort()).toEqual([...OBJECT_KINDS].sort())
    expect(OBJECT_KINDS).toHaveLength(20)
    for (const kind of OBJECT_KINDS) {
      const entry = OBJECTS[kind]
      expect(typeof entry.component).toBe("function")
      expect(entry.name.trim()).not.toBe("")
      expect(entry.tint).toMatch(/^#[0-9a-f]{6}$/)
    }
  })
})

describe("three/permission-stack", () => {
  it("separates the stack, then allows one operation and denies the next", () => {
    expect(stackTimeline(0)).toMatchObject({ explode: 0, phase: "idle" })
    expect(stackTimeline(0.3)).toMatchObject({ explode: 1, phase: "idle" })
    expect(stackTimeline(0.45).phase).toBe("a-falling")
    expect(stackTimeline(0.61).phase).toBe("a-done")
    expect(stackTimeline(0.75).phase).toBe("b-falling")
    expect(stackTimeline(1)).toMatchObject({ a: 1, b: 1, phase: "b-done" })
  })
})
