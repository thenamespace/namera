import Bluechip from "../objects/bluechip.tsx"
import type { ArtFieldMeta } from "./shared.ts"

export const meta: ArtFieldMeta = {
  name: "Chip macro",
  camera: { position: [-1, 0.6, 6], target: [0.4, 0, 0], fov: 26, fStop: 0.45 },
  light: "left"
}

/** A close macro of bluechip's mark: the V of the chart line cut through steel, in a thin plane of focus. */
export default function ChipMacroField() {
  return (
    <group position={[0, -0.6, -1]} rotation={[0.3, -0.8, 0.25]} scale={7}>
      <Bluechip lift={0.04} />
    </group>
  )
}
