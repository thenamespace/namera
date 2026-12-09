import { useMemo } from "react"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { GlossBlack } from "../materials.tsx"
import { type ArtFieldMeta, ribbedBead, seeded } from "./shared.ts"

const EYE: readonly [number, number, number] = [0, 3, 22]
const FOV = 30
const ASPECT = 1600 / 840

export const meta: ArtFieldMeta = {
  name: "Ribbed scatter",
  camera: { position: [...EYE], target: [0, 3, 0], fov: FOV, fStop: 0.6 }
}

/**
 * Ribbed beads floating in a loose ring around the edge of the frame, at several depths, with the middle left empty
 * for a centred title. Positions are picked in screen space, then pushed back to a depth, so the ring holds its shape
 * in the shot whatever the depth.
 */
export default function RibbedScatterField() {
  const geometry = useMemo(() => {
    const random = seeded(31)
    const tan = Math.tan((FOV / 2) * Math.PI / 180)
    const placed: Array<{ u: number; v: number; size: number }> = []
    const parts = []
    for (let attempt = 0; attempt < 2000 && placed.length < 26; attempt++) {
      const u = (random() * 2 - 1) * 1.08
      const v = (random() * 2 - 1) * 1.1
      // An ellipse in the middle of the frame stays clear.
      if ((u / 0.72) ** 2 + (v / 0.78) ** 2 < 1) continue
      const depth = 14 + random() * 18
      const radius = 0.7 + random() * 0.9
      const size = radius / (depth * tan)
      if (placed.some((other) => Math.hypot((other.u - u) * ASPECT, other.v - v) < (other.size + size) * 1.05)) continue
      placed.push({ u, v, size })
      const bead = ribbedBead(radius, 11 + Math.round(random() * 4), 0.06)
      bead.rotateX((random() - 0.5) * 2)
      bead.rotateZ((random() - 0.5) * 2)
      bead.translate(u * depth * tan * ASPECT, EYE[1] + v * depth * tan, EYE[2] - depth)
      parts.push(bead)
    }
    return mergeGeometries(parts)
  }, [])
  return (
    <mesh geometry={geometry}>
      <GlossBlack />
    </mesh>
  )
}
