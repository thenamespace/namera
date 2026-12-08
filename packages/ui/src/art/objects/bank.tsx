import { useMemo } from "react"
import { type ArtObjectMeta, extrude, finish, milled, roundedPolygon, roundedRect } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Bank", group: "Money", rotation: [-0.06, -0.42, 0] }

const COLUMNS = [-0.3, -0.1, 0.1, 0.3]
const SHAFT = 0.4

/** A bank front: three polished steps, four fluted brushed columns with polished caps and bases, a polished
    entablature, and a pediment whose brushed tympanum sits inside a polished frame. */
export default function Bank() {
  const [steps, shaft, cap, beam, frame, tympanum] = useMemo(() => {
    const outer = roundedPolygon([[-0.5, 0], [0.5, 0], [0, 0.24]], 0.03)
    outer.holes = [roundedPolygon([[-0.37, 0.04], [0.37, 0.04], [0, 0.18]], 0.015)]
    return [
      [0, 1, 2].map((step) => extrude(roundedRect(1.04 - step * 0.07, 0.05, 0.012), 0.36 - step * 0.06, 0.01, 4)),
      extrude(milled(0.055, 14, 0.01), SHAFT, 0).rotateX(-Math.PI / 2),
      extrude(roundedRect(0.15, 0.035, 0.01), 0.15, 0.008, 4),
      extrude(roundedRect(0.96, 0.08, 0.015), 0.26, 0.012, 4),
      extrude(outer, 0.22, 0.014, 4),
      extrude(roundedPolygon([[-0.38, 0.03], [0.38, 0.03], [0, 0.19]], 0.015), 0.16, 0.008, 4)
    ] as const
  }, [])
  return (
    <group>
      {steps.map((step, i) => (
        <mesh key={step.uuid} geometry={step} position={[0, -0.475 + i * 0.05, 0.03 - i * 0.03]}>
          <meshPhysicalMaterial {...finish.polished} />
        </mesh>
      ))}
      {COLUMNS.map((x) => (
        <group key={x} position-x={x}>
          <mesh geometry={cap} position-y={-0.33}>
            <meshPhysicalMaterial {...finish.polished} />
          </mesh>
          <mesh geometry={shaft} position-y={-0.11}>
            <meshPhysicalMaterial {...finish.brushed} />
          </mesh>
          <mesh geometry={cap} position-y={0.108}>
            <meshPhysicalMaterial {...finish.polished} />
          </mesh>
        </group>
      ))}
      <mesh geometry={beam} position-y={0.165}>
        <meshPhysicalMaterial {...finish.polished} />
      </mesh>
      <group position-y={0.215}>
        <mesh geometry={frame}>
          <meshPhysicalMaterial {...finish.polished} />
        </mesh>
        <mesh geometry={tympanum}>
          <meshPhysicalMaterial {...finish.brushed} />
        </mesh>
      </group>
    </group>
  )
}
