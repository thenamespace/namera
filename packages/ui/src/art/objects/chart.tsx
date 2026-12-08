import { useMemo } from "react"
import * as THREE from "three"
import { type ArtObjectMeta, extrude, finish, roundedRect } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Chart", group: "Money", rotation: [0.16, -0.2, 0] }

const BARS = [0.26, 0.4, 0.55, 0.78] as const
const PITCH = 0.2
const BASE = -0.36

/** A rising bar chart: four polished bars standing on a brushed plate with a polished lip, a polished trend line
    running over their tops to a beaded end. */
export default function Chart() {
  const [plate, lip, bars, trend] = useMemo(() => {
    const tops = BARS.map((height, i) => new THREE.Vector3((i - 1.5) * PITCH, BASE + height + 0.07, 0))
    return [
      extrude(roundedRect(1, 0.62, 0.08), 0.05, 0.015, 6).rotateX(-Math.PI / 2),
      extrude(roundedRect(1.02, 0.64, 0.09), 0.02, 0.01, 4).rotateX(-Math.PI / 2),
      BARS.map((height) => extrude(roundedRect(0.14, height, 0.03), 0.1, 0.018, 6).translate(0, height / 2, 0)),
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tops, false, "centripetal"), 96, 0.012, 16)
    ] as const
  }, [])
  return (
    <group>
      <mesh geometry={plate} position-y={BASE - 0.03}>
        <meshPhysicalMaterial {...finish.brushed} />
      </mesh>
      <mesh geometry={lip} position-y={BASE - 0.07}>
        <meshPhysicalMaterial {...finish.polished} />
      </mesh>
      {bars.map((bar, i) => (
        <mesh key={BARS[i]} geometry={bar} position={[(i - 1.5) * PITCH, BASE, 0]}>
          <meshPhysicalMaterial {...(i === bars.length - 1 ? finish.polished : finish.brushed)} />
        </mesh>
      ))}
      <mesh geometry={trend}>
        <meshPhysicalMaterial {...finish.polished} />
      </mesh>
      {BARS.map((height, i) => (
        <mesh key={height} position={[(i - 1.5) * PITCH, BASE + height + 0.07, 0]}>
          <sphereGeometry args={[i === BARS.length - 1 ? 0.034 : 0.022, 32, 24]} />
          <meshPhysicalMaterial {...finish.polished} />
        </mesh>
      ))}
    </group>
  )
}
