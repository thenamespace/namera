import { Metaballs as PaperMetaballs } from "@paper-design/shaders-react"
import type { ComponentProps } from "react"
import { shaderColors as c, ShaderFrame, useShaderMotion } from "./shader-frame.tsx"

export interface InkDropsProps extends Omit<ComponentProps<"div">, "ref"> {}

/** Drops of grey that merge and part. Playful but quiet, for empty states and loading screens. */
export function InkDrops(props: InkDropsProps) {
  const { ref, live, animated } = useShaderMotion()
  return (
    <ShaderFrame
      ref={ref}
      canvas={live && (
        <PaperMetaballs
          colorBack={c.ink0}
          colors={[c.fg3, c.ink5, c.fg2]}
          count={14}
          size={0.6}
          scale={1.3}
          speed={animated ? 0.6 : 0}
          frame={1200}
        />
      )}
      {...props}
    />
  )
}
