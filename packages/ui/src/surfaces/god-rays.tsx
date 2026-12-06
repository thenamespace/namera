import { GodRays as PaperGodRays } from "@paper-design/shaders-react"
import type { ComponentProps } from "react"
import { shaderColors as c, ShaderFrame, useShaderMotion } from "./shader-frame.tsx"

export interface GodRaysProps extends Omit<ComponentProps<"div">, "ref"> {
  /** The one tint in the bloom, as a 6-digit hex. Light only: never a state colour. */
  readonly tint?: `#${string}`
}

/** Rays falling from above the frame, white with a single tinted bloom. For heroes and launch moments. */
export function GodRays({ tint = c.violet, ...props }: GodRaysProps) {
  const { ref, live, animated } = useShaderMotion()
  return (
    <ShaderFrame
      ref={ref}
      canvas={live && (
        <PaperGodRays
          colorBack={c.ink0}
          colorBloom={tint}
          colors={["#ffffff14", `${tint}40`, "#ffffffcc", `${tint}66`]}
          density={0.3}
          spotty={0.25}
          midIntensity={0.35}
          midSize={0.2}
          intensity={0.7}
          bloom={0.35}
          offsetY={-0.6}
          speed={animated ? 0.5 : 0}
          frame={1200}
        />
      )}
      {...props}
    />
  )
}
