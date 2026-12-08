import { useMemo } from "react"
import { DarkSteel } from "../materials.tsx"
import { type ArtObjectMeta, extrude, insetPolygon, roundedPolygon, roundedRect, SATIN_STEEL } from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Envelope", group: "Moments", rotation: [-0.3, -0.5, 0.06] }

const W = 0.46
const H = 0.29
/** Where the side and bottom panels meet, and where the flap's point falls just below it. */
const CENTRE = [0, -0.03] as const
const FLAP_TIP = [0, -0.1] as const

const PANELS = [
  [[-W, H], [-W, -H], CENTRE],
  [[W, -H], [W, H], CENTRE],
  [[-W, -H], [W, -H], CENTRE]
] as const

/** A thick envelope: a dark steel body faced with satin panels split by seams, the flap raised over them. */
export default function Envelope() {
  const [body, panels, flap] = useMemo(() => {
    const panel = (points: ReadonlyArray<readonly [number, number]>) =>
      roundedPolygon(insetPolygon(points, 0.016), 0.03)
    return [
      extrude(roundedRect(1.02, 0.68, 0.09), 0.14, 0.035),
      extrude(PANELS.map(panel), 0.03, 0.012),
      extrude(panel([[W, 0], [-W, 0], [FLAP_TIP[0], FLAP_TIP[1] - H]]), 0.04, 0.016)
    ]
  }, [])
  return (
    <group>
      <mesh geometry={body}>
        <DarkSteel />
      </mesh>
      <mesh geometry={panels} position-z={0.1}>
        <meshPhysicalMaterial {...SATIN_STEEL} color="#a6a9af" />
      </mesh>
      {/* Tipped about its top edge so the point lifts off the panels and the flap casts its seam. */}
      <mesh geometry={flap} position={[0, H, 0.15]} rotation-x={-0.07}>
        <meshPhysicalMaterial {...SATIN_STEEL} />
      </mesh>
    </group>
  )
}
