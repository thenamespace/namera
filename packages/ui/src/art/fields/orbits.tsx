import { useMemo } from "react"
import * as THREE from "three"
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js"
import { BrushedSteel, GlossBlack } from "../materials.tsx"
import type { ArtFieldMeta } from "./shared.ts"

export const meta: ArtFieldMeta = {
  name: "Orbits",
  camera: { position: [0, 2.5, 16], target: [2, 0.5, 0], fov: 30, fStop: 0.4 }
}

/** Thin metal rings at many tilts around a black sphere, an armillary set off to one side. */
export default function OrbitField() {
  const rings = useMemo(() => {
    const parts = Array.from({ length: 13 }, (_, i) => {
      const radius = 2.6 + i * 0.62
      const ring = new THREE.TorusGeometry(radius, 0.06 + i * 0.006, 16, 256)
      ring.rotateX(Math.PI / 2 + 0.35 + Math.sin(i * 1.7) * 0.25)
      ring.rotateZ(Math.sin(i * 2.3) * 0.3 + 0.2)
      return ring
    })
    return mergeGeometries(parts)
  }, [])
  return (
    <group position={[4.5, 0.6, -3]}>
      <mesh>
        <sphereGeometry args={[1.8, 96, 64]} />
        <GlossBlack />
      </mesh>
      <mesh geometry={rings}>
        <BrushedSteel />
      </mesh>
    </group>
  )
}
