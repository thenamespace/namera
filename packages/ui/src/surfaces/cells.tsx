import { Voronoi as PaperVoronoi } from "@paper-design/shaders-react"
import type { ComponentProps } from "react"
import { shaderColors as c, ShaderFrame, useShaderMotion } from "./shader-frame.tsx"

export interface CellsProps extends Omit<ComponentProps<"div">, "ref"> {}

/** Slowly shifting cells with hairline gaps, like cracked glaze. A texture for cards and tiles. */
export function Cells(props: CellsProps) {
  const { ref, live, animated } = useShaderMotion()
  return (
    <ShaderFrame
      ref={ref}
      canvas={live && (
        <PaperVoronoi
          colors={[c.ink0, c.ink2, c.ink4]}
          stepsPerColor={2}
          colorGap={c.ink0}
          colorGlow={c.fg3}
          distortion={0.35}
          gap={0.012}
          glow={0.4}
          scale={1.4}
          speed={animated ? 0.3 : 0}
          frame={800}
        />
      )}
      {...props}
    />
  )
}
