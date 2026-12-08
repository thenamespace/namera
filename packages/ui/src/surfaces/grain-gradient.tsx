import { GrainGradient as PaperGrainGradient } from "@paper-design/shaders-react"
import type { ComponentProps } from "react"
import { shaderColors as c, ShaderFrame, useShaderMotion } from "./shader-frame.tsx"

export interface GrainGradientProps extends Omit<ComponentProps<"div">, "ref"> {
  /** Where the light pools. */
  readonly shape?: ComponentProps<typeof PaperGrainGradient>["shape"]
}

/** Grainy greyscale light, pooled in the corners by default. A quiet hero or card backdrop. */
export function GrainGradient({ shape = "corners", ...props }: GrainGradientProps) {
  const { ref, live, animated } = useShaderMotion()
  return (
    <ShaderFrame
      ref={ref}
      canvas={live && (
        <PaperGrainGradient
          colorBack={c.ink0}
          colors={[c.fg1, c.fg3, c.ink4]}
          shape={shape}
          softness={0.75}
          intensity={0.3}
          noise={0.4}
          speed={animated ? 0.5 : 0}
          frame={2400}
        />
      )}
      {...props}
    />
  )
}
