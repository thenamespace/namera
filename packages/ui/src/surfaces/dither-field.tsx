import { Dithering } from "@paper-design/shaders-react"
import type { ComponentProps } from "react"
import { shaderColors as c, ShaderFrame, useShaderMotion } from "./shader-frame.tsx"

export interface DitherFieldProps extends Omit<ComponentProps<"div">, "ref"> {
  /**
   * Height of one bar in px. The field is cut into equal bars and gaps, the rhythm of the mark's bars
   * (21.18 units each, a bar's height apart). `0` shows the field whole.
   */
  readonly bar?: number
}

/** An 8×8 Bayer dither over drifting noise, in grey on black, cut into the mark's bars. */
export function DitherField({ bar = 14, ...props }: DitherFieldProps) {
  const { ref, live, animated } = useShaderMotion()
  const mask = bar > 0
    ? `repeating-linear-gradient(180deg, #000 0 ${bar}px, transparent ${bar}px ${bar * 2}px)`
    : undefined
  return (
    <ShaderFrame
      canvasClassName={bar > 0 ? "bg-none *:opacity-85" : undefined}
      ref={ref}
      canvas={live && (
        <Dithering
          colorBack={c.ink0}
          colorFront="#c9c9ce"
          shape="simplex"
          type="8x8"
          size={2}
          scale={0.8}
          speed={animated ? 0.5 : 0}
          frame={3200}
          style={{ mask }}
        />
      )}
      {...props}
    />
  )
}
