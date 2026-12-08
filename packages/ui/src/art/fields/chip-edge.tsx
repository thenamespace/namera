import Bluechip from "../objects/bluechip.tsx"
import { Ground } from "./parts/ground.tsx"
import type { ArtFieldMeta } from "./shared.ts"

export const meta: ArtFieldMeta = {
  name: "Chip edge",
  camera: { position: [-6.2, 0.35, 12.5], target: [-1, 1.7, 0], fov: 26, fStop: 0.9 },
  light: "left"
}

/** bluechip's mark balanced on its edge on a mirror floor, seen from the floor itself, rim light along its curve. */
export default function ChipEdgeField() {
  return (
    <>
      <Ground roughness={0.12} />
      <group position={[0, 2.02, 0]} rotation={[0, -0.85, 0.08]} scale={4}>
        <Bluechip />
      </group>
    </>
  )
}
