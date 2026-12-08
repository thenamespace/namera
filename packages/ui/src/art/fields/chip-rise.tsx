import Bluechip from "../objects/bluechip.tsx"
import { Ground } from "./parts/ground.tsx"
import type { ArtFieldMeta } from "./shared.ts"

export const meta: ArtFieldMeta = {
  name: "Chip rise",
  camera: { position: [-5.6, 1.1, 13.5], target: [-1.1, 2.1, 0], fov: 28, fStop: 1.4 },
  light: "left"
}

/** bluechip's mark standing on a mirror floor, its upper half lifted clear of the lower along the chart line: the
    line rising, taken literally. */
export default function ChipRiseField() {
  return (
    <>
      <Ground roughness={0.16} />
      <group position={[0, 2.05, 0]} rotation={[0, -0.45, 0]} scale={4}>
        <Bluechip lift={0.12} />
      </group>
    </>
  )
}
