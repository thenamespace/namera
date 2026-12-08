import { Swirl as PaperSwirl } from "@paper-design/shaders-react"
import type { ComponentProps } from "react"
import { shaderColors as c, ShaderFrame, useShaderMotion } from "./shader-frame.tsx"

export interface BandsProps extends Omit<ComponentProps<"div">, "ref"> {}

/** Soft concentric bands that twist slowly. For section dividers and wide banners. */
export function Bands(props: BandsProps) {
  const { ref, live, animated } = useShaderMotion()
  return (
    <ShaderFrame
      ref={ref}
      canvas={live && (
        <PaperSwirl
          colorBack={c.ink0}
          colors={[c.ink2, c.ink4, c.ink5]}
          bandCount={5}
          twist={0.12}
          center={0.2}
          proportion={0.5}
          softness={1}
          noiseFrequency={0.4}
          noise={0.15}
          speed={animated ? 0.12 : 0}
          frame={3000}
        />
      )}
      {...props}
    />
  )
}
