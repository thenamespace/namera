import { Spiral as PaperSpiral } from "@paper-design/shaders-react"
import type { ComponentProps } from "react"
import { shaderColors as c, ShaderFrame, useShaderMotion } from "./shader-frame.tsx"

export interface SpiralProps extends Omit<ComponentProps<"div">, "ref"> {}

/** A tapered spiral that turns in place. Hypnotic in small doses: a loading or waiting screen. */
export function Spiral(props: SpiralProps) {
  const { ref, live, animated } = useShaderMotion()
  return (
    <ShaderFrame
      ref={ref}
      canvas={live && (
        <PaperSpiral
          colorBack={c.ink0}
          colorFront={c.ink5}
          density={1.8}
          distortion={0.3}
          strokeWidth={0.35}
          strokeTaper={0.4}
          strokeCap={0.5}
          noise={0.15}
          noiseFrequency={0.3}
          softness={0.35}
          scale={2.6}
          speed={animated ? 0.2 : 0}
          frame={500}
        />
      )}
      {...props}
    />
  )
}
