import { cn } from "@namera-ai/ui/lib/cn"
import { type CSSProperties, useState } from "react"

/**
 * A path-traced still, or a quiet placeholder while it has not been rendered yet: a faint dashed outline with the
 * piece's name, so a layout can be built around an object before its render lands.
 */
export function Still(
  { src, name, className, style, placeholder = true }: {
    readonly src: string
    readonly name: string
    readonly className?: string
    readonly style?: CSSProperties
    /** False draws nothing at all for a missing still, for backgrounds. */
    readonly placeholder?: boolean
  }
) {
  const [missing, setMissing] = useState<string>()
  if (missing === src) {
    if (!placeholder) return null
    return (
      <span
        className={cn(
          "grid place-items-center rounded-[18%] border border-dashed border-white/12 font-sans text-white/30",
          className
        )}
        style={{ ...style, containerType: "size" }}
      >
        <span className="px-[8%] text-center text-[max(9px,7cqmin)] leading-tight">{name}</span>
      </span>
    )
  }
  return (
    <img
      src={src}
      alt=""
      draggable={false}
      decoding="async"
      onError={() => setMissing(src)}
      className={cn("pointer-events-none select-none", className)}
      style={style}
    />
  )
}
