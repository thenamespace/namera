import { PulsingBorder as PaperPulsingBorder } from "@paper-design/shaders-react"
import type { ComponentProps } from "react"
import { shaderColors as c, ShaderFrame, useShaderMotion } from "./shader-frame.tsx"

const tones = {
  active: [c.active, "#a9d3ff", "#4aa3ff99"],
  allow: [c.allow, "#a6f0cf", "#3ddc9799"],
  warn: [c.warn, "#fadba6", "#f5b74e99"],
  deny: [c.deny, "#ffb0b2", "#ff616699"]
} as const

export interface PulsingBorderProps extends Omit<ComponentProps<"div">, "ref"> {
  /** The state it reports. `active`: an agent is acting right now. */
  readonly tone?: keyof typeof tones
}

/**
 * A soft border of light that breathes around its content (centred), while something is in progress: an agent
 * signing, a grant being checked. Put the status in text too; the light alone says nothing to a screen reader.
 */
export function PulsingBorder({ tone = "active", ...props }: PulsingBorderProps) {
  const { ref, live, animated } = useShaderMotion()
  return (
    <ShaderFrame
      canvasClassName="bg-none"
      ref={ref}
      canvas={live && (
        <PaperPulsingBorder
          colorBack="#00000000"
          colors={[...tones[tone]]}
          roundness={0.2}
          thickness={0.035}
          softness={0.85}
          intensity={0.25}
          bloom={0.3}
          spots={3}
          spotSize={0.4}
          pulse={animated ? 0.25 : 0}
          smoke={0.25}
          smokeSize={0.5}
          margin={0.08}
          speed={animated ? 0.8 : 0}
          frame={900}
        />
      )}
      {...props}
    />
  )
}
