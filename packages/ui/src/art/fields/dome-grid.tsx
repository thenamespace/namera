import { useMemo } from "react"
import * as THREE from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { DarkSteel } from "../materials.tsx"
import { Ground } from "./parts/ground.tsx"
import { type ArtFieldMeta, floor } from "./shared.ts"

export const meta: ArtFieldMeta = {
  name: "Dome grid",
  camera: { position: [0, 2.6, 12], target: [0, 0, -3], fov: 30, fStop: 0.18 },
  light: "left"
}

/** A plate of shallow metal studs in a strict grid, seen low so the rows run off into the dark. */
export default function DomeGridField() {
  const geometry = useMemo(() => {
    const parts = floor(44, 34, 0.8, 0, 131).map(({ x, z }) => {
      const dome = new THREE.SphereGeometry(0.3, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2)
      dome.scale(1, 0.75, 1)
      dome.translate(x, 0, z - 7)
      return dome
    })
    return mergeGeometries(parts)
  }, [])
  return (
    <>
      <Ground color="#101012" roughness={0.4} />
      <mesh geometry={geometry}>
        <DarkSteel />
      </mesh>
    </>
  )
}
