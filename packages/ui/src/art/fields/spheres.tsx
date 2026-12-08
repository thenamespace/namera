import { useMemo } from "react"
import * as THREE from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { SatinBlack } from "../materials.tsx"
import { type ArtFieldMeta, cells } from "./shared.ts"

export const meta: ArtFieldMeta = { name: "Spheres" }

export default function SphereField() {
  const geometry = useMemo(() => {
    const parts = cells(16, 10, 0.9).map(({ s, x, y, z }) => {
      const sphere = new THREE.SphereGeometry(0.95 * s, 48, 32)
      sphere.translate(x, y, z)
      return sphere
    })
    return mergeGeometries(parts)
  }, [])
  return (
    <mesh geometry={geometry}>
      <SatinBlack />
    </mesh>
  )
}
