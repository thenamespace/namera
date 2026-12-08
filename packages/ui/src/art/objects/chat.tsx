import { useMemo } from "react"
import * as THREE from "three"
import { DarkSteel, PolishedSteel } from "../materials.tsx"
import { type ArtObjectMeta, BRIGHT_STEEL, extrude, roundedRectAt, SATIN_STEEL } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Chat", group: "Agents", rotation: [-0.3, -0.5, 0.04] }

/** A speech bubble: a rounded body with a tail curling down from its lower left. */
function bubble() {
  const w = 0.5
  const top = 0.36
  const bottom = -0.24
  const r = 0.2
  const shape = new THREE.Shape()
  shape.moveTo(-w + r, top)
  shape.lineTo(w - r, top)
  shape.quadraticCurveTo(w, top, w, top - r)
  shape.lineTo(w, bottom + r)
  shape.quadraticCurveTo(w, bottom, w - r, bottom)
  shape.lineTo(-0.1, bottom)
  shape.quadraticCurveTo(-0.2, -0.42, -0.4, -0.47)
  shape.quadraticCurveTo(-0.3, -0.36, -0.3, bottom)
  shape.lineTo(-w + r, bottom)
  shape.quadraticCurveTo(-w, bottom, -w, bottom + r)
  shape.lineTo(-w, top - r)
  shape.quadraticCurveTo(-w, top, -w + r, top)
  return shape
}

/** A chat bubble with three dots: polished rim, recessed brushed face, three polished domes typing. */
export default function Chat() {
  const [frame, face] = useMemo(() => {
    const outer = bubble()
    outer.holes = [roundedRectAt(0, 0.06, 0.88, 0.48, 0.14)]
    return [extrude(outer, 0.16, 0.035), extrude(roundedRectAt(0, 0.06, 0.9, 0.5, 0.15), 0.06, 0.012)]
  }, [])
  return (
    <group position-y={0.04}>
      <mesh geometry={frame}>
        <meshPhysicalMaterial {...BRIGHT_STEEL} />
      </mesh>
      <mesh geometry={face} position-z={0.02}>
        <meshPhysicalMaterial {...SATIN_STEEL} />
      </mesh>
      <mesh geometry={face} position-z={-0.08} scale-z={0.3}>
        <DarkSteel />
      </mesh>
      {[-0.2, 0, 0.2].map((x) => (
        <mesh key={x} position={[x, 0.06, 0.06]} scale-z={0.6}>
          <sphereGeometry args={[0.065, 64, 32]} />
          <PolishedSteel />
        </mesh>
      ))}
    </group>
  )
}
