import type { ComponentProps, ReactNode } from "react"
import { useIntersectionObserver } from "usehooks-ts"
import { useReducedMotion } from "../hooks/use-reduced-motion.ts"
import { cn } from "../lib/cn.ts"

/** Theme colours as hex, for shader uniforms that can't read CSS variables. Mirrors `theme.css`. */
export const shaderColors = {
  ink0: "#000000",
  ink2: "#141517",
  ink4: "#1f2225",
  ink5: "#293034",
  fg1: "#f0f0f0",
  fg2: "#a1a4a5",
  fg3: "#6e7679",
  active: "#4aa3ff",
  allow: "#3ddc97",
  warn: "#f5b74e",
  deny: "#ff6166",
  violet: "#8f7dff"
} as const

/**
 * Whether a shader should be mounted (`live`: its frame is on screen) and moving (`animated`: no reduced motion).
 * Mounting only once 80px inside the viewport keeps a page at a handful of WebGL contexts (frames peeking in at the
 * edges stay on their ink stand-in) and renders nothing out of view.
 */
export function useShaderMotion() {
  const { ref, isIntersecting } = useIntersectionObserver({ rootMargin: "-80px 0px" })
  const reduced = useReducedMotion()
  return { ref, live: isIntersecting, animated: !reduced }
}

export interface ShaderFrameProps extends ComponentProps<"div"> {
  /** The shader, behind the children. An ink gradient stands in while it is absent. */
  readonly canvas: ReactNode
  /** Classes for the layer that holds the shader, e.g. a mask. */
  readonly canvasClassName?: string | undefined
}

/** Lays a Paper shader behind its children, filling the frame. */
export function ShaderFrame({ canvas, canvasClassName, className, children, ...props }: ShaderFrameProps) {
  return (
    <div data-slot="surface" className={cn("relative isolate overflow-hidden bg-ink-0", className)} {...props}>
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-0 -z-10 bg-[radial-gradient(60%_60%_at_50%_40%,var(--ink-3),var(--ink-0))] *:absolute *:inset-0 *:size-full",
          canvasClassName
        )}
      >
        {canvas}
      </div>
      {children}
    </div>
  )
}
