import { Waves as PaperWaves } from "@paper-design/shaders-react"
import type { ComponentProps } from "react"
import { shaderColors as c, ShaderFrame, useShaderMotion } from "./shader-frame.tsx"

export interface WaveLinesProps extends Omit<ComponentProps<"div">, "ref"> {}

/** Thin parallel wave lines, like a contour plot. Reads as precise and technical. */
export function WaveLines(props: WaveLinesProps) {
  const { ref, live } = useShaderMotion()
  return (
    <ShaderFrame
      ref={ref}
      canvas={live && (
        <PaperWaves
          colorBack={c.ink0}
          colorFront={c.ink5}
          shape={2.5}
          frequency={0.3}
          amplitude={0.6}
          spacing={0.55}
          proportion={0.05}
          softness={0.3}
          rotation={-12}
          scale={0.9}
        />
      )}
      {...props}
    />
  )
}
