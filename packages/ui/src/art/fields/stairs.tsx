import { useMemo } from "react"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { MatteBlack } from "../materials.tsx"
import { Ground } from "./parts/ground.tsx"
import { type ArtFieldMeta, floor } from "./shared.ts"

export const meta: ArtFieldMeta = {
  name: "Stairs",
  camera: { position: [12, 9, 13], target: [0, 1.5, -2], fov: 30, fStop: 0.35 },
  light: "top"
}

/** Square blocks whose heights climb in terraces along one diagonal, a stepped landscape. */
export default function StairField() {
  const geometry = useMemo(() => {
    const parts = floor(16, 12, 1.6, 0, 101).map(({ column, row, t, x, z }) => {
      const step = Math.max(0, Math.floor((column + row) / 2) - 3)
      const height = 0.4 + step * 0.45 + (t > 0.9 ? 0.45 : 0)
      const block = new RoundedBoxGeometry(1.5, height, 1.5, 3, 0.08)
      block.translate(x, height / 2, z)
      return block
    })
    return mergeGeometries(parts)
  }, [])
  return (
    <>
      <Ground />
      <mesh geometry={geometry}>
        <MatteBlack />
      </mesh>
    </>
  )
}
