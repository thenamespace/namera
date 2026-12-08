import OneClaw from "../objects/oneclaw.tsx"
import { Ground } from "./parts/ground.tsx"
import type { ArtFieldMeta } from "./shared.ts"

export const meta: ArtFieldMeta = {
  name: "Claw flat",
  camera: { position: [-4, 13, 9], target: [-0.8, 0, -0.5], fov: 30, fStop: 1.1 },
  light: "left"
}

/** 1Claw's mark laid on a satin floor, seen from above at an angle, a long soft shadow falling away from the key
    light. */
export default function ClawFlatField() {
  return (
    <>
      <Ground color="#0e0e10" roughness={0.6} />
      <group position={[0, 0.42, 0]} rotation={[-Math.PI / 2, 0, 0.5]} scale={6}>
        <OneClaw />
      </group>
    </>
  )
}
