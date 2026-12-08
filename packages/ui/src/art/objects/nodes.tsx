import { useMemo } from "react"
import * as THREE from "three"
import { SatinBlack } from "../materials.tsx"
import { type ArtObjectMeta, SATIN_STEEL } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Node graph", group: "Agents", rotation: [-0.3, -0.5, 0.04] }

const NODES = [
  { at: [0, 0.02, 0.05], r: 0.17 },
  { at: [-0.34, 0.28, -0.1], r: 0.11 },
  { at: [0.32, 0.32, 0.0], r: 0.12 },
  { at: [0.36, -0.22, 0.12], r: 0.1 },
  { at: [-0.3, -0.32, 0.08], r: 0.12 },
  { at: [-0.0, -0.42, -0.14], r: 0.08 },
  { at: [0.02, 0.44, -0.16], r: 0.08 }
] as const

const EDGES = [[0, 1], [0, 2], [0, 3], [0, 4], [4, 5], [3, 5], [2, 6], [1, 6], [1, 4]] as const

/** A rod from `a` to `b`: a cylinder stretched between them. */
function rod(a: readonly [number, number, number], b: readonly [number, number, number]) {
  const start = new THREE.Vector3(...a)
  const end = new THREE.Vector3(...b)
  const geometry = new THREE.CylinderGeometry(0.026, 0.026, start.distanceTo(end), 24)
  geometry.translate(0, start.distanceTo(end) / 2, 0)
  geometry.applyQuaternion(
    new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(start).normalize())
  )
  geometry.translate(...a)
  return geometry
}

/** A node graph: polished and satin black spheres joined by thin brushed rods, standing in for a mind. */
export default function Nodes() {
  const rods = useMemo(() => EDGES.map(([a, b]) => rod(NODES[a]!.at, NODES[b]!.at)), [])
  return (
    <group>
      {rods.map((geometry) => (
        <mesh key={geometry.uuid} geometry={geometry}>
          <meshPhysicalMaterial {...SATIN_STEEL} />
        </mesh>
      ))}
      {NODES.map(({ at, r }, index) => (
        <mesh key={at.join()} position={at}>
          <sphereGeometry args={[r, 96, 48]} />
          {index % 2 === 0 ? <meshPhysicalMaterial {...SATIN_STEEL} /> : <SatinBlack />}
        </mesh>
      ))}
    </group>
  )
}
