import { PerspectiveCamera, View } from "@react-three/drei"
import { useFrame } from "@react-three/fiber"
import { type CSSProperties, useRef } from "react"
import type * as THREE from "three"
import { useMediaQuery } from "usehooks-ts"
import { cn } from "../lib/cn.ts"
import { Chrome, Lit, Smoke, TileSkin } from "./materials.tsx"
import { Glow } from "./sprites.tsx"
import { Studio } from "./studio.tsx"

export type SwatchMaterial = "tile" | "smoke" | "chrome" | "lit"

function SwatchMaterialFor({ material, tint }: { readonly material: SwatchMaterial; readonly tint: string }) {
  switch (material) {
    case "tile":
      return <TileSkin />
    case "smoke":
      return <Smoke tint={tint} glow={1.4} />
    case "chrome":
      return <Chrome />
    case "lit":
      return <Lit tint={tint} intensity={3.2} />
  }
}

interface BallProps {
  readonly material: SwatchMaterial
  readonly tint: string
  readonly still: boolean
}

function Ball({ material, still, tint }: BallProps) {
  const mesh = useRef<THREE.Mesh>(null)
  useFrame((_, dt) => {
    if (!still && mesh.current) mesh.current.rotation.y += dt * 0.25
  })
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 6]} fov={22} />
      <Studio tint={tint} />
      {material === "lit" && <Glow tint={tint} size={3.4} opacity={0.35} position-z={-1} />}
      <mesh ref={mesh} rotation-x={0.3}>
        <sphereGeometry args={[0.95, 96, 96]} />
        <SwatchMaterialFor material={material} tint={tint} />
      </mesh>
    </>
  )
}

export interface MaterialSwatchProps {
  readonly material: SwatchMaterial
  readonly tint?: string
  /** Size in px. */
  readonly size?: number
  readonly className?: string
  readonly style?: CSSProperties
}

/** One of the four family materials on a slowly turning sphere, for specs. Renders through `<Stage>`. */
export function MaterialSwatch({ className, material, size = 120, style, tint = "#8f7dff" }: MaterialSwatchProps) {
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)")
  return (
    <div
      data-slot="material-swatch"
      aria-hidden="true"
      className={cn("relative flex-none", className)}
      style={{ width: size, height: size, ...style }}
    >
      <View className="absolute inset-0">
        <Ball material={material} tint={tint} still={reduce} />
      </View>
    </div>
  )
}
