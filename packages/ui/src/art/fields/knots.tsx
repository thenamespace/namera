import { useMemo } from "react"
import * as THREE from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { GlossBlack } from "../materials.tsx"
import { Ground } from "./parts/ground.tsx"
import { type ArtFieldMeta, pile, seeded } from "./shared.ts"

export const meta: ArtFieldMeta = {
  name: "Knots",
  camera: { position: [0, 7, 14], target: [0, 1.4, -2], fov: 30, fStop: 0.28 }
}

/** Torus knots of a few windings, tumbled together in a loose heap. */
export default function KnotField() {
  const geometry = useMemo(() => {
    const random = seeded(181)
    const parts = pile(110, 36, 20, [1.3, 1.7], 18).map(({ radius, x, y, z }) => {
      const knot = new THREE.TorusKnotGeometry(radius * 0.62, radius * 0.2, 220, 28, 2, 3 + Math.floor(random() * 2))
      knot.rotateX(random() * Math.PI)
      knot.rotateY(random() * Math.PI)
      knot.translate(x, y * 0.8, z - 1)
      return knot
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
