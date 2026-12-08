import { useMemo } from "react"
import * as THREE from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { Graphite } from "../materials.tsx"
import { Ground } from "./parts/ground.tsx"
import { type ArtFieldMeta, floor, roundedRectShape } from "./shared.ts"

export const meta: ArtFieldMeta = {
  name: "Tiles",
  camera: { position: [0, 13, 11], target: [0, 0, -1], fov: 32, fStop: 0.35 }
}

/** Square frames with rounded corners lying on the floor in a skewed grid, each turned a few degrees off. */
export default function TileField() {
  const geometry = useMemo(() => {
    const outline = roundedRectShape(2.4, 2.4, 0.35)
    outline.holes.push(roundedRectShape(1.6, 1.6, 0.12))
    const parts = floor(13, 10, 3.1, 0.4, 51).map(({ row, t, x, z }) => {
      const frame = new THREE.ExtrudeGeometry(outline, {
        depth: 0.22,
        bevelEnabled: true,
        bevelThickness: 0.06,
        bevelSize: 0.06,
        bevelSegments: 4,
        curveSegments: 24
      })
      frame.rotateX(-Math.PI / 2)
      frame.rotateY(0.5 + (t - 0.5) * 0.25)
      frame.translate(x + (row % 2) * 1.5, 0.06 + (t > 0.85 ? 0.35 : 0), z)
      return frame
    })
    return mergeGeometries(parts)
  }, [])
  return (
    <>
      <Ground />
      <mesh geometry={geometry}>
        <Graphite />
      </mesh>
    </>
  )
}
