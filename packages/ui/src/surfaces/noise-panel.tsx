import { Dithering } from "@paper-design/shaders-react"
import type { ComponentProps } from "react"
import { cn } from "../lib/cn.ts"
import { shaderColors as c, ShaderFrame, useShaderMotion } from "./shader-frame.tsx"

export interface NoisePanelProps extends Omit<ComponentProps<"div">, "ref"> {}

/**
 * A darkened greyscale dither field for a live product card to sit on, Polar-style: the generative surface stays
 * behind a shade, the card (`children`, centred) stays opaque and readable.
 */
export function NoisePanel({ className, children, ...props }: NoisePanelProps) {
  const { ref, live, animated } = useShaderMotion()
  return (
    <ShaderFrame
      className={cn("grid min-h-[520px] place-items-center rounded-3xl px-6 py-12 shadow-hairline", className)}
      ref={ref}
      canvas={live && (
        <Dithering
          colorBack={c.ink0}
          colorFront="#6e6e75"
          shape="warp"
          type="4x4"
          size={2}
          scale={0.9}
          speed={animated ? 0.35 : 0}
          frame={4100}
        />
      )}
      {...props}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(70%_70%_at_50%_50%,rgb(0_0_0/0.55),rgb(0_0_0/0.2)_70%,rgb(0_0_0/0.5)),linear-gradient(rgb(0_0_0/0.35),rgb(0_0_0/0.35))]"
      />
      {children}
    </ShaderFrame>
  )
}
