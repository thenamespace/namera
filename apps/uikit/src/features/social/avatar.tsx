import { cn } from "@namera-ai/ui/lib/cn"
import { LitMark } from "./art.tsx"
import { Scaled } from "./artboard.tsx"

/**
 * The avatar art: the lit mark on black under a soft overhead light, in a `size`-px square. `mark` is the mark's
 * width as a share of the canvas; `tint` adds one coloured bounce from below.
 */
export function AvatarArt(
  { size, mark = 0.52, tint }: {
    readonly size: number
    readonly mark?: number | undefined
    readonly tint?: string | undefined
  }
) {
  return (
    <div
      className="absolute inset-0 grid place-items-center"
      style={{
        background: [
          "radial-gradient(70% 55% at 50% 0%, rgb(255 255 255 / 0.07), transparent 70%)",
          "radial-gradient(36% 30% at 50% 48%, rgb(201 204 255 / 0.07), transparent 100%)",
          tint === undefined ? undefined : `radial-gradient(55% 40% at 50% 100%, ${tint}42, transparent 75%)`,
          "#000"
        ].filter((layer) => layer !== undefined).join(", ")
      }}
    >
      {/* LitMark's box has 20 units of room for the bevel on each side of the 180-unit mark. */}
      <LitMark size={size * mark * (220 / 180)} style={{ marginTop: -size * 0.04 }} />
    </div>
  )
}

/** An avatar at display size inside a mock-up, cropped the way a platform crops it. */
export function AvatarCrop(
  { size, radius = "50%", art = 400, mark, tint, className }: {
    readonly size: number
    readonly radius?: string | number
    /** The source artboard's size. */
    readonly art?: number
    readonly mark?: number
    readonly tint?: string
    readonly className?: string
  }
) {
  return (
    <span
      className={cn("relative inline-block shrink-0 overflow-hidden shadow-[0_0_0_0.75px_var(--line-2)]", className)}
      style={{ width: size, height: size, borderRadius: radius }}
    >
      <Scaled w={art} h={art} width={size}>
        <AvatarArt size={art} mark={mark} tint={tint} />
      </Scaled>
    </span>
  )
}
