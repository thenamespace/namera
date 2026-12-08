import { useMemo } from "react"
import * as THREE from "three"
import { type ArtObjectMeta, circle, extrude, finish, inset, roundedRect } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Passkey", group: "Security", rotation: [-0.1, -0.36, 0.05] }

const HOLE_Y = 0.2

/** A hardware passkey: a polished fob with a brushed face, a round touch sensor ringed in polish, a status light,
    and a split ring through the eyelet at the top. */
export default function Passkey() {
  const [body, face, sensor, sensorRing, ring] = useMemo(() => {
    const outline = roundedRect(0.48, 0.8, 0.19).getPoints(16)
    const shell = new THREE.Shape(outline)
    shell.holes = [circle(0.055, 0, HOLE_Y)]
    const plate = inset(outline, 0.04)
    plate.holes = [circle(0.075, 0, HOLE_Y)]
    const band = circle(0.13)
    band.holes = [circle(0.105)]
    return [
      extrude(shell, 0.1, 0.035, 8),
      extrude(plate, 0.04, 0.012, 6),
      extrude(circle(0.11), 0.02, 0.012, 6),
      extrude(band, 0.02, 0.008, 6),
      new THREE.TorusGeometry(0.13, 0.017, 24, 96)
    ]
  }, [])
  return (
    <group position-y={-0.08}>
      <mesh geometry={body}>
        <meshPhysicalMaterial {...finish.polished} />
      </mesh>
      <mesh geometry={face} position-z={0.075}>
        <meshPhysicalMaterial {...finish.brushed} />
      </mesh>
      <group position={[0, -0.12, 0.105]}>
        <mesh geometry={sensor} position-z={-0.004}>
          <meshPhysicalMaterial {...finish.gunmetal} />
        </mesh>
        <mesh geometry={sensorRing}>
          <meshPhysicalMaterial {...finish.polished} />
        </mesh>
      </group>
      <mesh position={[0, 0.05, 0.108]} scale={[1, 1, 0.5]}>
        <sphereGeometry args={[0.018, 24, 16]} />
        <meshPhysicalMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1.5} roughness={0.2} />
      </mesh>
      <mesh geometry={ring} position-y={HOLE_Y + 0.13} rotation-y={Math.PI / 2.4}>
        <meshPhysicalMaterial {...finish.polished} />
      </mesh>
    </group>
  )
}
