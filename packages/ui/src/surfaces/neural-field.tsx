import { NeuroNoise as PaperNeuroNoise } from "@paper-design/shaders-react"
import type { ComponentProps } from "react"
import { shaderColors as c, ShaderFrame, useShaderMotion } from "./shader-frame.tsx"

export interface NeuralFieldProps extends Omit<ComponentProps<"div">, "ref"> {}

/** Fine filaments of light, like a nervous system. The one tint (blue) lives in the mid tone. */
export function NeuralField(props: NeuralFieldProps) {
  const { ref, live, animated } = useShaderMotion()
  return (
    <ShaderFrame
      ref={ref}
      canvas={live && (
        <PaperNeuroNoise
          colorBack={c.ink0}
          colorMid="#1b3a5e"
          colorFront={c.fg2}
          brightness={0.02}
          contrast={0.35}
          speed={animated ? 0.4 : 0}
          frame={1500}
        />
      )}
      {...props}
    />
  )
}
