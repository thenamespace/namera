import OneClaw from "../objects/oneclaw.tsx"
import { Ground } from "./parts/ground.tsx"
import type { ArtFieldMeta } from "./shared.ts"

export const meta: ArtFieldMeta = {
  name: "Claw monument",
  camera: { position: [-5.9, 1, 13.5], target: [-1.2, 2.1, 0], fov: 28, fStop: 1.4 },
  light: "left"
}

/** 1Claw's claws standing tall on a mirror-black floor, seen from low down: a monument, rim-lit from behind. */
export default function ClawMonumentField() {
  return (
    <>
      <Ground roughness={0.16} />
      <group position={[0, 2.15, 0]} rotation={[0, -0.6, 0]} scale={4.1}>
        <OneClaw />
      </group>
    </>
  )
}
