import { useMemo } from "react"
import * as THREE from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { GlossBlack } from "../materials.tsx"
import { Ground } from "./parts/ground.tsx"
import { type ArtFieldMeta, seeded } from "./shared.ts"

export const meta: ArtFieldMeta = {
  name: "Rings",
  camera: { position: [-3, 9, 14], target: [0, 0.5, -2], fov: 30, fStop: 0.3 }
}

/** Fat tori scattered flat and leaning against each other. */
export default function RingField() {
  const geometry = useMemo(() => {
    const random = seeded(61)
    const parts = Array.from({ length: 70 }, () => {
      const radius = 1 + random() * 0.6
      const tube = 0.32 + random() * 0.12
      const ring = new THREE.TorusGeometry(radius, tube, 32, 96)
      const leaning = random() < 0.35
      ring.rotateX(Math.PI / 2 + (leaning ? 0.9 + random() * 0.5 : (random() - 0.5) * 0.15))
      ring.rotateY(random() * Math.PI * 2)
      ring.translate((random() - 0.5) * 34, leaning ? radius * 0.8 : tube, -14 + random() * 18)
      return ring
    })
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
