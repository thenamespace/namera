import { IconTile } from "@namera-ai/ui/three/icon-tile"
import type { ObjectKind } from "@namera-ai/ui/three/objects"
import { type ReactNode, useEffect, useRef, useState } from "react"
import { captureFrame } from "../assets/canvas-capture.ts"

interface Job {
  readonly kind: ObjectKind
  readonly bare: boolean
  readonly resolve: (png: Blob) => void
  readonly reject: (error: unknown) => void
}

/** Export size in CSS px; the canvas renders at twice that on retina screens, plus room for the object's glow. */
const SIZE = 640
/** Time for the scene's textures and environment to settle before the frame is taken. */
const SETTLE_MS = 900

/**
 * Renders an object large and still in its own transparent canvas, takes one frame as a PNG, and unmounts it. The
 * render sits invisible on screen while it runs: off screen, the canvas would pause.
 */
export function useObjectRender(): readonly [(kind: ObjectKind, bare: boolean) => Promise<Blob>, ReactNode] {
  const [job, setJob] = useState<Job>()
  const holder = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (job === undefined) return
    const timer = setTimeout(() => {
      const canvas = holder.current?.querySelector("canvas")
      const frame = canvas === null || canvas === undefined
        ? Promise.reject(new Error("The object did not render"))
        : captureFrame(canvas)
      frame.then(job.resolve, job.reject).finally(() => setJob(undefined))
    }, SETTLE_MS)
    return () => clearTimeout(timer)
  }, [job])

  const render = (kind: ObjectKind, bare: boolean) =>
    new Promise<Blob>((resolve, reject) => setJob({ kind, bare, resolve, reject }))
  const stage = job === undefined ?
    null :
    (
      <div ref={holder} aria-hidden="true" className="pointer-events-none fixed top-0 left-0 -z-50 opacity-0">
        <IconTile kind={job.kind} bare={job.bare} size={SIZE} still standalone />
      </div>
    )
  return [render, stage]
}
