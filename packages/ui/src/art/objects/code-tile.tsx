import { useMemo } from "react"
import { GlossBlack } from "../materials.tsx"
import {
  type ArtObjectMeta,
  BRIGHT_STEEL,
  extrude,
  roundedPolygon,
  roundedRect,
  SATIN_STEEL,
  strokeOutline
} from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Code tile", group: "Build", rotation: [-0.3, -0.5, 0.04] }

const GLYPHS = [
  [[-0.14, 0.12], [-0.27, 0], [-0.14, -0.12]],
  [[0.14, 0.12], [0.27, 0], [0.14, -0.12]],
  [[0.045, 0.15], [-0.045, -0.15]]
] as const

/** An app tile with code brackets: a satin squircle bezel around a lacquered black face, `</>` raised in steel. */
export default function CodeTile() {
  const [bezel, face, glyphs] = useMemo(() => {
    const outer = roundedRect(0.94, 0.94, 0.3)
    outer.holes = [roundedRect(0.72, 0.72, 0.2)]
    const strokes = GLYPHS.map((points) => roundedPolygon(strokeOutline(points, 0.075), 0.025))
    return [
      extrude(outer, 0.18, 0.05),
      extrude(roundedRect(0.74, 0.74, 0.21), 0.1, 0.015),
      extrude(strokes, 0.04, 0.015)
    ]
  }, [])
  return (
    <group>
      <mesh geometry={bezel}>
        <meshPhysicalMaterial {...SATIN_STEEL} />
      </mesh>
      <mesh geometry={face} position-z={-0.01}>
        <GlossBlack />
      </mesh>
      <mesh geometry={glyphs} position-z={0.06}>
        <meshPhysicalMaterial {...BRIGHT_STEEL} />
      </mesh>
    </group>
  )
}
