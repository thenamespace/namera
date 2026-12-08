import { useMemo } from "react"
import type * as THREE from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { ClearGlass } from "../materials.tsx"
import { Ground } from "./parts/ground.tsx"
import { type ArtFieldMeta, roundedCylinder, seeded } from "./shared.ts"

export const meta: ArtFieldMeta = {
  name: "Glass coins",
  camera: { position: [2, 6, 13], target: [1, 1.8, -2], fov: 32, fStop: 0.3 },
  light: "top"
}

/** Thick coins leaning in a loose drift across the floor: most soft-touch black, a few in clear cast glass. */
export default function GlassCoinField() {
  const [black, glass] = useMemo(() => {
    const random = seeded(31)
    const solid: Array<THREE.BufferGeometry> = []
    const clear: Array<THREE.BufferGeometry> = []
    for (let i = 0; i < 60; i++) {
      const radius = 1.7 + random() * 0.6
      const isGlass = i % 7 === 3
      const coin = roundedCylinder(radius, isGlass ? 0.55 : 0.32, isGlass ? 0.22 : 0.12, 96)
      coin.rotateX(Math.PI / 2 - 0.25 - random() * 0.7)
      coin.rotateY((random() - 0.5) * 1.6)
      const x = (random() - 0.5) * 32
      const z = -14 + random() * 16
      coin.translate(x, radius * (0.7 + random() * 0.5), z)
      ;(isGlass ? clear : solid).push(coin)
    }
    return [mergeGeometries(solid), mergeGeometries(clear)]
  }, [])
  return (
    <>
      <Ground />
      <mesh geometry={black}>
        <meshPhysicalMaterial color="#070708" roughness={0.7} />
      </mesh>
      <mesh geometry={glass}>
        <ClearGlass />
      </mesh>
    </>
  )
}
