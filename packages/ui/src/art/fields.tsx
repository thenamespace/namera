import { useMemo } from "react"
import * as THREE from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { SatinBlack } from "./materials.tsx"

/* Pattern fields: many small objects packed into a plane facing the camera, merged into one mesh so the path
   tracer builds one BVH. Seeded so a field renders the same every time. */

function seeded(seed: number) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

/** A loose hex packing of `count` × `rows` cells across a 24 × 14 wall, each cell jittered. */
function cells(columns: number, rows: number, jitter: number, seed = 7) {
  const random = seeded(seed)
  const out: Array<{ x: number; y: number; z: number; s: number; r: number }> = []
  const width = 26
  const height = 15
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const x = ((column + (row % 2) * 0.5) / columns - 0.5) * width
      const y = (row / (rows - 1) - 0.5) * height
      out.push({
        x: x + (random() - 0.5) * jitter,
        y: y + (random() - 0.5) * jitter,
        z: (random() - 0.5) * jitter * 1.5,
        s: 0.85 + random() * 0.3,
        r: random() * Math.PI * 2
      })
    }
  }
  return out
}

function Field({ geometry }: { readonly geometry: THREE.BufferGeometry }) {
  return (
    <mesh geometry={geometry}>
      <SatinBlack />
    </mesh>
  )
}

/** Packed satin spheres, as a pile seen from the front. */
export function SphereField() {
  const geometry = useMemo(() => {
    const parts = cells(16, 10, 0.9).map(({ s, x, y, z }) => {
      const sphere = new THREE.SphereGeometry(0.95 * s, 48, 32)
      sphere.translate(x, y, z)
      return sphere
    })
    return mergeGeometries(parts)
  }, [])
  return <Field geometry={geometry} />
}

/** A sphere with horizontal ribs, turned on a lathe: the ribbed bead. */
function ribbedBead(radius: number, ribs: number) {
  const points: Array<THREE.Vector2> = []
  const steps = 160
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const angle = -Math.PI / 2 + t * Math.PI
    const rib = 1 + 0.045 * Math.cos(t * ribs * Math.PI * 2)
    points.push(new THREE.Vector2(Math.cos(angle) * radius * rib, Math.sin(angle) * radius))
  }
  return new THREE.LatheGeometry(points, 64)
}

/** Ribbed beads, tilted at random, sparse and large. */
export function RibbedField() {
  const geometry = useMemo(() => {
    const random = seeded(11)
    const parts = cells(9, 6, 1.6, 11).map(({ r, s, x, y, z }) => {
      const bead = ribbedBead(1.3 * s, 14)
      bead.rotateX(random() * 1.2 - 0.6)
      bead.rotateZ(r)
      bead.translate(x, y, z)
      return bead
    })
    return mergeGeometries(parts)
  }, [])
  return <Field geometry={geometry} />
}

/** Rows of upright cylinders with rounded caps, like a field of pegs seen at an angle. */
export function CylinderField() {
  const geometry = useMemo(() => {
    const parts = cells(18, 9, 0.3, 5).map(({ s, x, y, z }) => {
      const peg = new THREE.CapsuleGeometry(0.42, 2.4 * s, 8, 32)
      peg.rotateX(Math.PI / 2)
      peg.translate(x, y, z + 1.2 * s)
      return peg
    })
    return mergeGeometries(parts)
  }, [])
  return <Field geometry={geometry} />
}

export const FIELDS = { spheres: SphereField, ribbed: RibbedField, cylinders: CylinderField } as const
export type FieldId = keyof typeof FIELDS
