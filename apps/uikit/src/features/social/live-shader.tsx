import { cn } from "@namera-ai/ui/lib/cn"
import { useShaderMotion } from "@namera-ai/ui/surfaces/shader-frame"
import type { CSSProperties, ReactNode } from "react"

/**
 * Holds a static Paper shader that mounts only while its box is on screen: browsers cap WebGL contexts (~16) and a
 * social page has more artboards than that. Off screen it is empty, so the artboard's black shows through. An
 * artboard on screen always has its shader, so its export captures it.
 */
export function LiveShader(
  { children, className, style }: {
    readonly children: ReactNode
    readonly className?: string
    readonly style?: CSSProperties
  }
) {
  const { ref, live } = useShaderMotion()
  return (
    <div
      ref={ref}
      aria-hidden
      className={cn("pointer-events-none absolute *:absolute *:inset-0 *:size-full", className)}
      style={style}
    >
      {live && children}
    </div>
  )
}

/** Props every social shader takes: frozen on one frame, with a drawing buffer that survives for exports. */
export const still = {
  speed: 0,
  minPixelRatio: 1,
  webGlContextAttributes: { preserveDrawingBuffer: true }
} as const
