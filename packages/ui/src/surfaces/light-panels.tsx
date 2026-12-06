import { ColorPanels as PaperColorPanels } from "@paper-design/shaders-react"
import type { ComponentProps } from "react"
import { shaderColors as c, ShaderFrame, useShaderMotion } from "./shader-frame.tsx"

export interface LightPanelsProps extends Omit<ComponentProps<"div">, "ref"> {}

/** Sheets of grey light turning in depth. Architectural; for launches and hero sections. */
export function LightPanels(props: LightPanelsProps) {
  const { ref, live, animated } = useShaderMotion()
  return (
    <ShaderFrame
      ref={ref}
      canvas={live && (
        <PaperColorPanels
          colorBack={c.ink0}
          colors={[c.fg3, c.ink5, c.fg2, c.ink4]}
          length={1.1}
          edges
          blur={0.15}
          fadeIn={1}
          fadeOut={0.35}
          density={2.5}
          gradient={0.4}
          scale={0.9}
          speed={animated ? 0.3 : 0}
          frame={1000}
        />
      )}
      {...props}
    />
  )
}
