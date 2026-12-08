import { useMemo } from "react"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { GlossBlack } from "../materials.tsx"
import { Ground } from "./parts/ground.tsx"
import { type ArtFieldMeta, pile, seeded } from "./shared.ts"

export const meta: ArtFieldMeta = {
  name: "Cubes",
  camera: { position: [-4, 9, 14], target: [0, 1.2, -2], fov: 30, fStop: 0.3 },
  light: "right"
}

/** Rounded cubes tipped out in a heap, each landing at its own angle. */
export default function CubeField() {
  const geometry = useMemo(() => {
    const random = seeded(141)
    const parts = pile(260, 36, 20, [0.8, 1.1], 14).map(({ radius, x, y, z }) => {
      const side = radius * 1.35
      const cube = new RoundedBoxGeometry(side, side, side, 4, side * 0.12)
      cube.rotateX(random() * Math.PI)
      cube.rotateY(random() * Math.PI)
      cube.rotateZ(random() * Math.PI)
      cube.translate(x, y * 0.85, z - 3)
      return cube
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
