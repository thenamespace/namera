import { SmokeRing as PaperSmokeRing } from "@paper-design/shaders-react"
import type { ComponentProps } from "react"
import { shaderColors as c, ShaderFrame, useShaderMotion } from "./shader-frame.tsx"

export interface SmokeRingProps extends Omit<ComponentProps<"div">, "ref"> {}

/** A ring of white smoke around an empty centre, for a mark or a single object to sit in. */
export function SmokeRing(props: SmokeRingProps) {
  const { ref, live, animated } = useShaderMotion()
  return (
    <ShaderFrame
      ref={ref}
      canvas={live && (
        <PaperSmokeRing
          colorBack={c.ink0}
          colors={[c.fg2, c.ink5]}
          noiseScale={2.6}
          noiseIterations={8}
          radius={0.28}
          thickness={0.55}
          innerShape={0.7}
          scale={0.85}
          speed={animated ? 0.35 : 0}
          frame={2000}
        />
      )}
      {...props}
    />
  )
}
