import { useMemo } from "react"
import { GlossBlack } from "../materials.tsx"
import {
  type ArtObjectMeta,
  BRIGHT_STEEL,
  extrude,
  roundedPolygon,
  roundedRect,
  roundedRectAt,
  SATIN_STEEL,
  strokeOutline
} from "./shared.ts"

export const meta: ArtObjectMeta = { name: "Terminal", group: "Build", rotation: [-0.3, -0.5, 0.04] }

/** A terminal window: a satin steel shell with a title bar of three lights over a sunken black screen, a raised
    prompt chevron and cursor bar on it. */
export default function Terminal() {
  const [shell, screen, prompt, caret] = useMemo(() => {
    const outer = roundedRect(1.04, 0.8, 0.12)
    outer.holes = [roundedRectAt(0, -0.07, 0.92, 0.56, 0.07)]
    return [
      extrude(outer, 0.16, 0.035),
      extrude(roundedRectAt(0, -0.07, 0.93, 0.57, 0.075), 0.08, 0.01),
      extrude(roundedPolygon(strokeOutline([[-0.34, 0.03], [-0.22, -0.07], [-0.34, -0.17]], 0.055), 0.02), 0.04, 0.012),
      extrude(roundedRect(0.16, 0.05, 0.02), 0.04, 0.012)
    ]
  }, [])
  return (
    <group>
      <mesh geometry={shell}>
        <meshPhysicalMaterial {...SATIN_STEEL} />
      </mesh>
      <mesh geometry={screen} position-z={-0.01}>
        <GlossBlack />
      </mesh>
      <mesh geometry={prompt} position-z={0.05}>
        <meshPhysicalMaterial {...BRIGHT_STEEL} />
      </mesh>
      <mesh geometry={caret} position={[-0.06, -0.15, 0.05]}>
        <meshPhysicalMaterial {...BRIGHT_STEEL} />
      </mesh>
      {[-0.42, -0.35, -0.28].map((x) => (
        <mesh key={x} position={[x, 0.31, 0.1]} scale-z={0.45}>
          <sphereGeometry args={[0.026, 48, 24]} />
          <meshPhysicalMaterial {...BRIGHT_STEEL} />
        </mesh>
      ))}
    </group>
  )
}
