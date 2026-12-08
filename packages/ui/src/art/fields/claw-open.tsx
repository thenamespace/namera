import OneClaw from "../objects/oneclaw.tsx"
import type { ArtFieldMeta } from "./shared.ts"

export const meta: ArtFieldMeta = {
  name: "Claw open",
  camera: { position: [-4.2, 2.6, 14], target: [-0.6, 0.4, 0], fov: 30, fStop: 0.9 },
  light: "left"
}

/** 1Claw's mark drawn apart, each claw tipped away from the other, floating over the dark: a vault opening. */
export default function ClawOpenField() {
  return (
    <group position={[0, 0.4, 0]} rotation={[0.35, -0.5, 0.1]} scale={5}>
      {([-1, 1] as const).map((side) => (
        <group key={side} position={[side * 0.16, 0, side * 0.08]} rotation={[0, side * 0.32, side * 0.05]}>
          <OneClaw half={side < 0 ? "left" : "right"} />
        </group>
      ))}
    </group>
  )
}
