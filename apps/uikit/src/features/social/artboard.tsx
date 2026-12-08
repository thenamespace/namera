import { cn } from "@namera-ai/ui/lib/cn"
import { domToBlob, domToSvg } from "modern-screenshot"
import { type ReactNode, useLayoutEffect, useRef, useState } from "react"
import { AssetActions } from "../assets/asset-actions.tsx"

/** Scale that fits a `width`-px artboard into the measured element. */
function useFitScale(width: number) {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0)
  useLayoutEffect(() => {
    const element = ref.current
    if (element === null) return
    const measure = () => setScale(element.clientWidth / width)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [width])
  return [ref, scale] as const
}

/** How a platform crops the preview: a circle (avatars), a rounded square, or no frame at all. */
export type ArtboardShape = "circle" | "round" | "flat"

export interface ArtboardProps {
  /** Caption, e.g. "X / Twitter avatar". */
  readonly name: string
  /** Export file name without extension, e.g. "namera-x-avatar". */
  readonly file: string
  /** The asset's real size in px; it is drawn at this size and scaled to the column. */
  readonly w: number
  readonly h: number
  readonly note?: string
  readonly shape?: ArtboardShape
  /** Caps the shown width, in px. */
  readonly max?: number
  readonly className?: string
  /** Drawn over the preview but left out of exports, e.g. safe-area zones. */
  readonly overlay?: ReactNode
  /** Exports with a transparent background instead of black, for shaped assets like icons. */
  readonly clear?: boolean
  readonly children: ReactNode
}

/**
 * A social asset drawn at its real pixel size, scaled to the column, captioned with its size and with Copy and
 * Download (SVG or PNG at full size). Exports capture the artboard's DOM, so shaders inside must keep their drawing
 * buffer (`webGlContextAttributes={{ preserveDrawingBuffer: true }}`) and 3D objects come in as stills (`TileStill`).
 */
export function Artboard(
  { name, file, w, h, note, shape, max, className, overlay, clear = false, children }: ArtboardProps
) {
  const [fit, scale] = useFitScale(w)
  const art = useRef<HTMLDivElement>(null)
  const node = () => {
    if (art.current === null) throw new Error("Artboard not rendered")
    return art.current
  }
  const svg = async () => {
    const url = await domToSvg(node(), { width: w, height: h })
    return decodeURIComponent(url.slice(url.indexOf(",") + 1))
  }
  const png = () => domToBlob(node(), { width: w, height: h, scale: 1, type: "image/png" })
  return (
    <figure className={cn("m-0 grid min-w-0 gap-3", className)} style={{ maxWidth: max }}>
      <div
        ref={fit}
        className={cn(
          "relative w-full overflow-hidden bg-ink-0",
          shape === "circle" ? "rounded-full" : shape === "round" ? "rounded-[16%]" : "rounded-2xl",
          shape !== "flat" && "shadow-hairline"
        )}
        style={{ aspectRatio: `${w} / ${h}` }}
      >
        <div
          className="absolute top-0 left-0 origin-top-left"
          style={{ width: w, height: h, transform: `scale(${scale})`, visibility: scale === 0 ? "hidden" : undefined }}
        >
          <div ref={art} className={cn("relative size-full overflow-hidden", !clear && "bg-ink-0")}>{children}</div>
        </div>
        {overlay}
      </div>
      <figcaption className="flex flex-wrap items-center gap-x-3 gap-y-1 px-0.5">
        <span className="text-[13.5px] font-medium text-fg-1">{name}</span>
        <span className="font-mono text-[12px] text-fg-3 tabular-nums">{w} × {h}</span>
        {note !== undefined && <span className="text-[12.5px] text-fg-3">{note}</span>}
        <span className="ml-auto">
          <AssetActions name={file} svg={svg} png={png} pngWidth={w} />
        </span>
      </figcaption>
    </figure>
  )
}

/** A frame-less, non-exporting artboard scaled to fill its container's width, for mock-ups of a whole asset. */
export function Fit(
  { w, h, children, className }: {
    readonly w: number
    readonly h: number
    readonly children: ReactNode
    readonly className?: string
  }
) {
  const [ref, scale] = useFitScale(w)
  return (
    <div ref={ref} className={cn("relative w-full overflow-hidden", className)} style={{ aspectRatio: `${w} / ${h}` }}>
      <div
        className="absolute top-0 left-0 origin-top-left"
        style={{ width: w, height: h, transform: `scale(${scale})`, visibility: scale === 0 ? "hidden" : undefined }}
      >
        {children}
      </div>
    </div>
  )
}

/** A frame-less artboard scaled to an exact on-screen width, for tiny avatars inside mock-ups. */
export function Scaled(
  { w, h, width, children }: {
    readonly w: number
    readonly h: number
    readonly width: number
    readonly children: ReactNode
  }
) {
  const scale = width / w
  return (
    <div className="relative shrink-0 overflow-hidden" style={{ width, height: h * scale }}>
      <div
        className="absolute top-0 left-0 origin-top-left"
        style={{ width: w, height: h, transform: `scale(${scale})` }}
      >
        {children}
      </div>
    </div>
  )
}
