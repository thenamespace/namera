import { useMemo } from "react"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import { DarkSteel, GlossBlack } from "../materials.tsx"
import { type ArtObjectMeta, BRIGHT_STEEL, circle, extrude, roundedRect, SATIN_STEEL, smooth } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Clock", group: "Moments", rotation: [-0.3, -0.5, 0.04] }

/** A hand pivoting at the centre, pointing at `angle` (clockwise from twelve). */
function Hand({ angle, length, width }: { readonly angle: number; readonly length: number; readonly width: number }) {
  const geometry = useMemo(() => {
    const hand = extrude(roundedRect(width, length, width / 2), 0.02, 0.008)
    hand.translate(0, length / 2 - 0.04, 0)
    return hand
  }, [length, width])
  return (
    <mesh geometry={geometry} rotation-z={-angle}>
      <meshPhysicalMaterial {...BRIGHT_STEEL} />
    </mesh>
  )
}

/** A clock at ten past ten: a thick satin bezel around a sunk lacquered dial, bright ticks and hands, a crown. */
export default function Clock() {
  const [bezel, dial, tick, hour] = useMemo(() => {
    const ring = circle(0.46)
    ring.holes = [circle(0.38)]
    return [
      smooth(extrude(ring, 0.16, 0.04)),
      extrude(circle(0.385), 0.06, 0.01),
      new RoundedBoxGeometry(0.022, 0.05, 0.02, 3, 0.006),
      new RoundedBoxGeometry(0.03, 0.09, 0.025, 3, 0.008)
    ]
  }, [])
  return (
    <group position-y={-0.04}>
      <mesh geometry={bezel}>
        <meshPhysicalMaterial {...SATIN_STEEL} />
      </mesh>
      <mesh geometry={dial} position-z={-0.03}>
        <GlossBlack />
      </mesh>
      {Array.from({ length: 12 }, (_, index) => (
        <group key={index} rotation-z={(index * Math.PI) / 6}>
          <mesh geometry={index % 3 === 0 ? hour : tick} position={[0, index % 3 === 0 ? 0.3 : 0.315, 0.015]}>
            <meshPhysicalMaterial {...BRIGHT_STEEL} />
          </mesh>
        </group>
      ))}
      <group position-z={0.04}>
        <Hand angle={-Math.PI / 3} length={0.24} width={0.04} />
      </group>
      <group position-z={0.065}>
        <Hand angle={Math.PI / 3} length={0.33} width={0.028} />
      </group>
      <mesh position-z={0.06} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.035, 0.035, 0.05, 48]} />
        <DarkSteel />
      </mesh>
      <mesh position-y={0.52}>
        <cylinderGeometry args={[0.05, 0.05, 0.07, 48]} />
        <meshPhysicalMaterial {...BRIGHT_STEEL} />
      </mesh>
      <mesh position-y={0.47}>
        <cylinderGeometry args={[0.025, 0.025, 0.06, 24]} />
        <DarkSteel />
      </mesh>
    </group>
  )
}
