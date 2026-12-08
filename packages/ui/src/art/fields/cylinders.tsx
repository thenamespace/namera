import { useMemo } from "react"
import * as THREE from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { SatinBlack } from "../materials.tsx"
import { type ArtFieldMeta, cells } from "./shared.ts"

export const meta: ArtFieldMeta = { name: "Capsules" }

export default function CylinderField() {
  const geometry = useMemo(() => {
    const parts = cells(18, 9, 0.3, 5).map(({ s, x, y, z }) => {
      const peg = new THREE.CapsuleGeometry(0.42, 2.4 * s, 8, 32)
      peg.rotateX(Math.PI / 2)
      peg.translate(x, y, z + 1.2 * s)
      return peg
    })
    return mergeGeometries(parts)
  }, [])
  return (
    <mesh geometry={geometry}>
      <SatinBlack />
    </mesh>
  )
}
