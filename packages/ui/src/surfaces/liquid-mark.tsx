import { LiquidMetal } from "@paper-design/shaders-react"
import { type ComponentProps, useMemo } from "react"
import { MARK_HEIGHT, MARK_PATHS, MARK_WIDTH } from "../components/brand/mark.tsx"
import { shaderColors as c, ShaderFrame, useShaderMotion } from "./shader-frame.tsx"

/** Rasterises the mark, white on transparent, to a square PNG data URL for the shader's image input. */
function markImage(size: number, pad: number): string | undefined {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = size
  const ctx = canvas.getContext("2d")
  if (ctx === null) return undefined
  const scale = (size * (1 - pad * 2)) / MARK_WIDTH
  ctx.translate((size - MARK_WIDTH * scale) / 2, (size - MARK_HEIGHT * scale) / 2)
  ctx.scale(scale, scale)
  ctx.fillStyle = "#fff"
  // A canvas fill, not Array.prototype.fill: the rule mistakes the method name.
  // oxlint-disable-next-line unicorn/no-array-fill-with-reference-type
  ctx.fill(new Path2D(MARK_PATHS.join(" ")))
  return canvas.toDataURL("image/png")
}

export interface LiquidMarkProps extends Omit<ComponentProps<"div">, "ref"> {
  /** Accessible name, e.g. "Namera". Without one it is decorative. */
  readonly label?: string
  /** Space around the mark, as a share of the frame. */
  readonly pad?: number
}

/** The mark in liquid metal, for one hero moment per page. Not a logo replacement: UI uses `Mark`. */
export function LiquidMark({ label, pad = 0.2, ...props }: LiquidMarkProps) {
  const { ref, live, animated } = useShaderMotion()
  const image = useMemo(() => markImage(1024, pad), [pad])
  return (
    <ShaderFrame
      role={label === undefined ? undefined : "img"}
      aria-label={label}
      canvasClassName="bg-none"
      ref={ref}
      canvas={live && (
        <LiquidMetal
          image={image}
          colorBack="#00000000"
          colorTint={c.fg1}
          repetition={3}
          softness={0.3}
          shiftRed={0.2}
          shiftBlue={0.25}
          distortion={0.1}
          contour={0.5}
          angle={70}
          scale={0.85}
          fit="contain"
          speed={animated ? 0.6 : 0}
          frame={1500}
        />
      )}
      {...props}
    />
  )
}
