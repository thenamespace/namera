import { useMemo } from "react"
import * as THREE from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { GlossBlack } from "../materials.tsx"
import { Ground } from "./parts/ground.tsx"
import { type ArtFieldMeta, seeded } from "./shared.ts"

export const meta: ArtFieldMeta = {
  name: "Beads",
  camera: { position: [0, 12, 11], target: [0, 0, -1], fov: 30, fStop: 0.35 }
}

/** Strings of touching beads snaking across the floor side by side, like loose necklaces. */
export default function BeadField() {
  const geometry = useMemo(() => {
    const random = seeded(111)
    const parts: Array<THREE.BufferGeometry> = []
    for (let strand = 0; strand < 12; strand++) {
      const z0 = -15 + strand * 2
      const phase = random() * Math.PI * 2
      const points = Array.from({ length: 12 }, (_, i) => {
        const x = -22 + i * 4
        return new THREE.Vector3(x, 0, z0 + Math.sin(x * 0.2 + phase) * 0.7 + (random() - 0.5) * 0.3)
      })
      const curve = new THREE.CatmullRomCurve3(points)
      const radius = 0.32 + random() * 0.12
      const count = Math.floor(curve.getLength() / (radius * 2.05))
      for (let i = 0; i < count; i++) {
        const p = curve.getPointAt(i / count)
        const bead = new THREE.SphereGeometry(radius, 28, 20)
        bead.translate(p.x, radius, p.z)
        parts.push(bead)
      }
    }
    return mergeGeometries(parts)
  }, [])
  return (
    <>
      <Ground />
      <mesh geometry={geometry}>
        <GlossBlack />
      </mesh>
    </>
  )
}
