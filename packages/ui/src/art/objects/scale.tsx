import { useMemo } from "react"
import * as THREE from "three"
import { type ArtObjectMeta, finish, lathe } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Scale", group: "Money", rotation: [0.22, -0.4, 0] }

const TILT = 0.09
const ARM = 0.4

/** A pan: a shallow turned dish with a rolled rim. */
const PAN = [[0, -0.035], [0.1, -0.032], [0.16, -0.015], [0.19, 0.012], [0.195, 0.02], [0.185, 0.02], [0.155, -0.004], [
  0.1,
  -0.02
], [0, -0.022]] as const

/** A pan hung from one end of the beam on three rods. */
function Hanger({ side, geometry }: { readonly side: number; readonly geometry: THREE.BufferGeometry }) {
  const x = side * ARM * Math.cos(TILT)
  const y = 0.3 - side * ARM * Math.sin(TILT)
  const drop = 0.48
  return (
    <group position={[x, y, 0]}>
      {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((angle) => {
        const foot = new THREE.Vector3(Math.cos(angle) * 0.18, -drop, Math.sin(angle) * 0.18)
        const length = foot.length()
        return (
          <mesh
            key={angle}
            position={foot.clone().multiplyScalar(0.5)}
            quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), foot.clone().normalize())}
          >
            <cylinderGeometry args={[0.0045, 0.0045, length, 12]} />
            <meshPhysicalMaterial {...finish.polished} />
          </mesh>
        )
      })}
      <mesh>
        <sphereGeometry args={[0.022, 24, 16]} />
        <meshPhysicalMaterial {...finish.polished} />
      </mesh>
      <mesh geometry={geometry} position-y={-drop - 0.02}>
        <meshPhysicalMaterial {...finish.brushed} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

/** A balance scale: a stepped polished foot, a slim brushed column with a finial, a beam tipped a few degrees, and
    two brushed pans on fine rods. */
export default function Scale() {
  const [foot, pan] = useMemo(
    () => [
      lathe([[0, -0.5], [0.22, -0.5], [0.23, -0.485], [0.22, -0.47], [0.14, -0.45], [0.13, -0.43], [0.06, -0.41], [
        0.04,
        -0.38
      ], [0, -0.38]], 96),
      lathe(PAN, 96)
    ],
    []
  )
  return (
    <group>
      <mesh geometry={foot}>
        <meshPhysicalMaterial {...finish.polished} side={THREE.DoubleSide} />
      </mesh>
      <mesh position-y={-0.04}>
        <cylinderGeometry args={[0.022, 0.03, 0.7, 48]} />
        <meshPhysicalMaterial {...finish.brushed} />
      </mesh>
      <mesh position-y={0.34}>
        <sphereGeometry args={[0.045, 32, 24]} />
        <meshPhysicalMaterial {...finish.polished} />
      </mesh>
      <mesh position-y={0.3} rotation-z={Math.PI / 2 - TILT}>
        <capsuleGeometry args={[0.018, ARM * 2, 8, 32]} />
        <meshPhysicalMaterial {...finish.polished} />
      </mesh>
      <Hanger side={-1} geometry={pan} />
      <Hanger side={1} geometry={pan} />
    </group>
  )
}
