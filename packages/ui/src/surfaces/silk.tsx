import { Warp as PaperWarp } from "@paper-design/shaders-react"
import type { ComponentProps } from "react"
import { shaderColors as c, ShaderFrame, useShaderMotion } from "./shader-frame.tsx"

export interface SilkProps extends Omit<ComponentProps<"div">, "ref"> {}

/** Folded greyscale silk: slow swirls of light over ink. A calm hero backdrop. */
export function Silk(props: SilkProps) {
  const { ref, live, animated } = useShaderMotion()
  return (
    <ShaderFrame
      ref={ref}
      canvas={live && (
        <PaperWarp
          colors={[c.ink0, c.ink5, c.ink0, c.fg3]}
          proportion={0.45}
          softness={1}
          distortion={0.2}
          swirl={0.7}
          swirlIterations={10}
          shapeScale={0.08}
          shape="edge"
          speed={animated ? 0.25 : 0}
          frame={6000}
        />
      )}
      {...props}
    />
  )
}
