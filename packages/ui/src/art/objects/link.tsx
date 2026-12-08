import { useMemo } from "react"
import * as THREE from "three"
import { type ArtObjectMeta, BRIGHT_STEEL, SATIN_STEEL } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Link", group: "Build", rotation: [0.1, -0.4, 0] }

/** A chain link: a thick tube around a stadium path, `length` between the centres of its round ends. */
function chainLink(length: number, radius: number, thickness: number) {
  const points = Array.from({ length: 96 }, (_, index) => {
    const t = (index / 96) * Math.PI * 2
    const x = Math.cos(t) * radius + Math.sign(Math.cos(t)) * (length / 2)
    return new THREE.Vector3(x, Math.sin(t) * radius, 0)
  })
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, true), 256, thickness, 48, true)
}

/** Two rounded links interlocked at right angles, one satin and one bright, set on a diagonal. */
export default function Link() {
  const geometry = useMemo(() => chainLink(0.34, 0.15, 0.06), [])
  return (
    <group rotation-z={Math.PI / 4}>
      <mesh geometry={geometry} position-x={-0.2}>
        <meshPhysicalMaterial {...SATIN_STEEL} />
      </mesh>
      <mesh geometry={geometry} position-x={0.2} rotation-x={Math.PI / 2}>
        <meshPhysicalMaterial {...BRIGHT_STEEL} />
      </mesh>
    </group>
  )
}
