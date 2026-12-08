import { useMemo } from "react"
import { DarkSteel } from "../materials.tsx"
import { type ArtObjectMeta, BRIGHT_STEEL, circle, extrude, roundedPolygon, SATIN_STEEL } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Gear", group: "Agents", rotation: [-0.3, -0.5, 0.04] }

const TEETH = 9

/** A gear's outline: flat-topped teeth with tapered flanks around a root circle. */
function gearOutline() {
  const points: Array<readonly [number, number]> = []
  const step = (Math.PI * 2) / TEETH
  for (let tooth = 0; tooth < TEETH; tooth++) {
    const a = tooth * step
    for (const [offset, radius] of [[0, 0.4], [0.2, 0.4], [0.32, 0.5], [0.68, 0.5], [0.8, 0.4]] as const) {
      const angle = a + offset * step
      points.push([Math.cos(angle) * radius, Math.sin(angle) * radius])
    }
  }
  return points
}

/** A gear: a thick polished toothed ring around a recessed brushed web with lightening holes and a raised hub. */
export default function Gear() {
  const [ring, web, hub] = useMemo(() => {
    const outer = roundedPolygon(gearOutline(), 0.025)
    outer.holes = [circle(0.3)]
    const plate = circle(0.31)
    plate.holes = Array.from({ length: 6 }, (_, index) => {
      const angle = (index / 6) * Math.PI * 2
      return circle(0.055, Math.cos(angle) * 0.2, Math.sin(angle) * 0.2)
    })
    const collar = circle(0.11)
    collar.holes = [circle(0.05)]
    return [extrude(outer, 0.16, 0.03), extrude(plate, 0.06, 0.012), extrude(collar, 0.14, 0.02)]
  }, [])
  return (
    <group rotation-z={0.1}>
      <mesh geometry={ring}>
        <meshPhysicalMaterial {...BRIGHT_STEEL} />
      </mesh>
      <mesh geometry={web} position-z={0.02}>
        <meshPhysicalMaterial {...SATIN_STEEL} />
      </mesh>
      <mesh geometry={hub} position-z={0.05}>
        <meshPhysicalMaterial {...BRIGHT_STEEL} />
      </mesh>
      <mesh position-z={-0.07}>
        <circleGeometry args={[0.32, 64]} />
        <DarkSteel />
      </mesh>
    </group>
  )
}
