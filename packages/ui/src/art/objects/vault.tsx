import { useMemo } from "react"
import * as THREE from "three"
import { around, type ArtObjectMeta, circle, extrude, finish } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Vault", group: "Security", rotation: [-0.1, -0.4, 0] }

const SPOKES = [0, Math.PI / 3, (Math.PI * 2) / 3]

/** A round vault door: a thick polished jamb studded with bolts, a brushed door with a turned groove, barrel
    hinges on one side, and a three-spoke wheel with knobbed ends on a polished hub. */
export default function Vault() {
  const [jamb, door, groove, hub, hinge] = useMemo(() => {
    const ring = circle(0.5)
    ring.holes = [circle(0.4)]
    const band = circle(0.3)
    band.holes = [circle(0.285)]
    return [
      extrude(ring, 0.14, 0.03, 8),
      extrude(circle(0.405), 0.09, 0.012, 6),
      extrude(band, 0.02, 0.006, 4),
      extrude(circle(0.085), 0.08, 0.02, 8),
      new THREE.CylinderGeometry(0.035, 0.035, 0.13, 48)
    ]
  }, [])
  return (
    <group>
      <mesh geometry={jamb}>
        <meshPhysicalMaterial {...finish.polished} />
      </mesh>
      <mesh geometry={door} position-z={-0.01}>
        <meshPhysicalMaterial {...finish.brushed} />
      </mesh>
      <mesh geometry={groove} position-z={0.045}>
        <meshPhysicalMaterial {...finish.polished} />
      </mesh>
      {around(16, 0.45).map(([x, y]) => (
        <mesh key={`${x}${y}`} position={[x, y, 0.1]} scale={[1, 1, 0.55]}>
          <sphereGeometry args={[0.022, 24, 16]} />
          <meshPhysicalMaterial {...finish.gunmetal} />
        </mesh>
      ))}
      {[0.22, -0.22].map((y) => (
        <mesh key={y} geometry={hinge} position={[0.5, y, -0.02]}>
          <meshPhysicalMaterial {...finish.gunmetal} />
        </mesh>
      ))}
      <mesh geometry={hub} position-z={0.08}>
        <meshPhysicalMaterial {...finish.polished} />
      </mesh>
      <group position-z={0.15}>
        {SPOKES.map((angle) => (
          <group key={angle} rotation-z={angle}>
            <mesh rotation-z={Math.PI / 2}>
              <capsuleGeometry args={[0.024, 0.5, 8, 24]} />
              <meshPhysicalMaterial {...finish.polished} />
            </mesh>
            {[0.27, -0.27].map((x) => (
              <mesh key={x} position-x={x}>
                <sphereGeometry args={[0.038, 32, 24]} />
                <meshPhysicalMaterial {...finish.polished} />
              </mesh>
            ))}
          </group>
        ))}
        <mesh scale={[1, 1, 0.6]}>
          <sphereGeometry args={[0.05, 32, 24]} />
          <meshPhysicalMaterial {...finish.gunmetal} />
        </mesh>
      </group>
    </group>
  )
}
