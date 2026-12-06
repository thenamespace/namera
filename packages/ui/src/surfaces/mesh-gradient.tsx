import { MeshGradient as PaperMeshGradient } from "@paper-design/shaders-react"
import type { ComponentProps } from "react"
import { shaderColors as c, ShaderFrame, useShaderMotion } from "./shader-frame.tsx"

export interface MeshGradientProps extends Omit<ComponentProps<"div">, "ref"> {}

/** A slow swirl through the ink ramp with a little grain. Darker and calmer than `GrainGradient`. */
export function MeshGradient(props: MeshGradientProps) {
  const { ref, live, animated } = useShaderMotion()
  return (
    <ShaderFrame
      ref={ref}
      canvas={live && (
        <PaperMeshGradient
          colors={[c.ink0, c.ink5, "#5a5a62", "#0b0b0d"]}
          distortion={0.8}
          swirl={0.35}
          grainOverlay={0.2}
          speed={animated ? 0.3 : 0}
          frame={1800}
        />
      )}
      {...props}
    />
  )
}
