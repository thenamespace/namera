import { Dithering as PaperDithering } from "@paper-design/shaders-react"
import type { ComponentProps } from "react"
import { shaderColors as c, ShaderFrame, useShaderMotion } from "./shader-frame.tsx"

export interface DitherProps extends Omit<ComponentProps<"div">, "ref"> {
  /** The field the dots follow. */
  readonly shape?: ComponentProps<typeof PaperDithering>["shape"]
  /** Dot size in px. */
  readonly size?: number
}

/** An ordered-dither field in greyscale on ink: a slow, printed-looking backdrop for a closing call to action. */
export function Dither({ shape = "warp", size = 2, ...props }: DitherProps) {
  const { ref, live, animated } = useShaderMotion()
  return (
    <ShaderFrame
      ref={ref}
      canvas={live && (
        <PaperDithering
          colorBack={c.ink0}
          colorFront={c.fg3}
          shape={shape}
          type="4x4"
          size={size}
          speed={animated ? 0.35 : 0}
          frame={1800}
        />
      )}
      {...props}
    />
  )
}
