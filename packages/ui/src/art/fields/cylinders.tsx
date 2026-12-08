import { useMemo } from "react"
import * as THREE from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { ClearGlass, GlossBlack } from "../materials.tsx"
import { Ground } from "./parts/ground.tsx"
import { type ArtFieldMeta, seeded } from "./shared.ts"

export const meta: ArtFieldMeta = {
  name: "Capsules",
  camera: { position: [-2, 13, 9], target: [0, 0, -0.5], fov: 34, fStop: 0.35 }
}

/** Long rods laid along one diagonal in loose lanes, some raised on others, a few in glass. */
export default function CylinderField() {
  const [black, glass] = useMemo(() => {
    const random = seeded(23)
    const solid: Array<THREE.BufferGeometry> = []
    const clear: Array<THREE.BufferGeometry> = []
    const angle = -Math.PI / 4
    for (let lane = -9; lane <= 9; lane++) {
      let along = -16 + random() * 3
      while (along < 16) {
        const length = 2.2 + random() * 3.2
        const radius = 0.34 + random() * 0.08
        const rod = new THREE.CapsuleGeometry(radius, length, 12, 40)
        rod.rotateZ(Math.PI / 2)
        rod.rotateY(angle)
        const centre = along + length / 2
        const across = lane * 1.25 + (random() - 0.5) * 0.3
        const lift = random() < 0.25 ? 0.75 + random() * 0.9 : 0
        rod.translate(
          Math.cos(angle) * centre - Math.sin(angle) * across,
          radius + lift,
          -Math.sin(angle) * centre - Math.cos(angle) * across
        )
        ;(random() < 0.08 ? clear : solid).push(rod)
        along += length + radius * 2 + 0.4 + random() * 2.4
      }
    }
    return [mergeGeometries(solid), mergeGeometries(clear)]
  }, [])
  return (
    <>
      <Ground />
      <mesh geometry={black}>
        <GlossBlack />
      </mesh>
      <mesh geometry={glass}>
        <ClearGlass />
      </mesh>
    </>
  )
}
