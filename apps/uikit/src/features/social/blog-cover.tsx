import { cn } from "@namera-ai/ui/lib/cn"
import type { ReactNode } from "react"
import type { CoverObject } from "../objects/cover-objects.ts"
import type { TileKind } from "./art.tsx"
import { COVER_PATTERNS, type CoverPatternId } from "./cover-patterns.ts"

/*
 * Blog post covers, 1200 × 630, after a study of how a well-kept product blog dresses its posts. One recipe, six
 * layouts: a charcoal ground with one soft beam of light from above, an optional faded pattern, a small label pill,
 * a light serif (or sans) title, and one hero element, which is a 3D object, a glass tile, a giant number, a faded
 * product window or a person's portrait.
 */

/** `chrome:<name>` for a cover object, `brand:<kind>` for a tinted brand object. */
export type CoverArt = `chrome:${CoverObject}` | `brand:${TileKind}`

export type CoverTemplate = "object" | "tile" | "headline" | "number" | "interface" | "person"
export type CoverPattern = "none" | CoverPatternId
export type CoverFont = "serif" | "sans"

export interface BlogCoverProps {
  readonly template: CoverTemplate
  /** The title; wrap one word in *asterisks* to set it in italic. */
  readonly title: string
  /** The pill above the title ("Guide", "New"); empty for none. */
  readonly label: string
  readonly font: CoverFont
  readonly pattern: CoverPattern
  /** The hero object, for the object and tile layouts: a chrome cover object, or one of the brand's tinted objects. */
  readonly object: CoverArt
  /** The big figure, for the number layout ("6,000,000"). */
  readonly figure: string
  /** For the person layout: a square photo URL (the Namera mark without one) and a role under the name. */
  readonly avatar: string
  readonly role: string
}

const emphasise = (title: string): ReactNode =>
  title.split(/(\*[^*]+\*)/).map((part, i) =>
    part.startsWith("*") && part.endsWith("*") && part.length > 2
      // oxlint-disable-next-line react/no-array-index-key
      ? <em key={i} className="italic">{part.slice(1, -1)}</em>
      : part
  )

/** White fading to grey, top left to bottom right, as light falls on lettering. */
const LIT_TEXT = "bg-[linear-gradient(to_right_bottom,#ffffff_25%,rgb(255_255_255/0.5))] bg-clip-text text-transparent"

function Title(
  { children, font, size, className }: {
    readonly children: string
    readonly font: CoverFont
    readonly size: number
    readonly className?: string
  }
) {
  return (
    <h2
      className={cn(
        "m-0 pb-[0.08em] text-balance",
        LIT_TEXT,
        font === "serif"
          ? "font-display leading-[1.04] font-normal tracking-[-0.012em]"
          : "font-sans leading-[1.08] font-medium tracking-[-0.04em]",
        className
      )}
      style={{ fontSize: font === "serif" ? size : size * 0.82 }}
    >
      {emphasise(children)}
    </h2>
  )
}

function Pill({ children }: { readonly children: string }) {
  if (children === "") return null
  return (
    <span className="inline-flex h-[30px] items-center rounded-full bg-[#121214] px-3.5 font-sans text-[15px] font-medium text-[#ececec] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.16)]">
      {children}
    </span>
  )
}

/** The ground every cover shares: charcoal, a beam of light from above, a faded pattern, a little grain. */
function Ground(
  { pattern, beam, children }: { readonly pattern: CoverPattern; readonly beam: string; readonly children: ReactNode }
) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#08080a] font-sans">
      {pattern !== "none" && (
        <div
          aria-hidden="true"
          className="absolute -inset-1/2 [mask-image:radial-gradient(45%_45%_at_50%_50%,#000,transparent)]"
          style={COVER_PATTERNS[pattern].style}
        />
      )}
      {/* A wide, soft shaft of light falling from above, and the haze where it lands. */}
      <div
        aria-hidden="true"
        className="absolute -top-[40%] h-[150%] w-[38%] blur-[40px]"
        style={{
          left: beam,
          transform: "rotate(24deg)",
          background: "linear-gradient(180deg, rgb(255 255 255 / 0.16), rgb(255 255 255 / 0.04) 60%, transparent)"
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_-10%,rgb(255_255_255/0.07),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_50%,transparent_55%,rgb(0_0_0/0.65))]"
      />
      {children}
    </div>
  )
}

export const coverArtSrc = (art: CoverArt) =>
  art.startsWith("chrome:") ? `/cover-objects/${art.slice(7)}.webp` : `/objects/${art.slice(6)}.webp`

/** A 3D object render; the black around it drops out against the ground. */
function ObjectArt(
  { art, size, className }: { readonly art: CoverArt; readonly size: number; readonly className: string }
) {
  return (
    <img
      src={coverArtSrc(art)}
      alt=""
      width={size}
      height={size}
      draggable={false}
      className={cn("pointer-events-none absolute select-none mix-blend-lighten", className)}
    />
  )
}

/** The hero on a glass tile: a brand object's own tile render, or a chrome object set into a squircle. */
function TileArt(
  { art, size, className }: { readonly art: CoverArt; readonly size: number; readonly className: string }
) {
  if (art.startsWith("chrome:")) {
    return (
      <span
        className={cn(
          "absolute grid place-items-center rounded-[26%] bg-[linear-gradient(160deg,#1d1e22,#0b0b0d)] shadow-[inset_0_0_0_1.5px_rgb(255_255_255/0.14),inset_0_2px_0_rgb(255_255_255/0.1),0_40px_80px_-20px_#000]",
          className
        )}
        style={{ width: size * 0.72, height: size * 0.72, margin: size * 0.14 }}
      >
        <img
          src={coverArtSrc(art)}
          alt=""
          width={size * 0.6}
          height={size * 0.6}
          draggable={false}
          className="mix-blend-lighten"
        />
      </span>
    )
  }
  return (
    <img
      src={`/tiles/${art.slice(6)}.webp`}
      alt=""
      width={size}
      height={size}
      draggable={false}
      className={cn("pointer-events-none absolute select-none mix-blend-lighten", className)}
    />
  )
}

/** Hairline guides crossing at a point, fading out: the drafting lines around a centred tile. */
function Guides({ x, y }: { readonly x: number; readonly y: number }) {
  const line = "absolute bg-[rgb(255_255_255/0.14)]"
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 [mask-image:radial-gradient(60%_70%_at_50%_50%,#000_30%,transparent)]"
    >
      <span className={cn(line, "inset-y-0 w-px")} style={{ left: x - 150 }} />
      <span className={cn(line, "inset-y-0 w-px")} style={{ left: x + 150 }} />
      <span className={cn(line, "inset-x-0 h-px")} style={{ top: y - 150 }} />
      <span className={cn(line, "inset-x-0 h-px")} style={{ top: y + 150 }} />
    </div>
  )
}

function Window() {
  const rows = [70, 52, 88, 40, 64, 76, 34, 58]
  return (
    <div className="absolute top-[110px] -right-[60px] h-[460px] w-[560px] overflow-hidden rounded-[22px] bg-[#0d0d10] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12),0_40px_90px_-30px_#000] [mask-image:linear-gradient(90deg,#000_55%,transparent),linear-gradient(#000_60%,transparent)] [mask-composite:intersect]">
      <div className="flex h-12 items-center gap-2 border-b border-[rgb(255_255_255/0.08)] px-5">
        {[0, 1, 2].map((dot) => (
          <i key={dot} className="size-3 rounded-full shadow-[inset_0_0_0_1.5px_rgb(255_255_255/0.18)]" />
        ))}
      </div>
      <div className="grid gap-4 p-7">
        {rows.map((width, i) => (
          <span
            key={width}
            className="h-3 rounded-full bg-[rgb(255_255_255/0.08)]"
            style={{ width: `${width}%`, marginLeft: i % 3 === 1 ? 24 : 0 }}
          />
        ))}
      </div>
    </div>
  )
}

function Avatar({ src }: { readonly src: string }) {
  return (
    <span className="grid size-[150px] place-items-center overflow-hidden rounded-full bg-[#141417] shadow-[0_0_0_6px_#08080a,0_0_0_7px_rgb(255_255_255/0.16)]">
      {src === "" ?
        (
          <svg viewBox="0 0 180 149" className="w-[70px] fill-[#ececec]" aria-hidden="true">
            <path d="M52.9 21.5H0v21.2h52.9zM137.2 63.5h21.2V0H52.5v21.2h53v21.2h-53v21.1h53v21.2h-53v21.2h53v21.2h-53v21.2h105.9V84.7h-21.2zM52.9 63.8H0V85h52.9zM52.9 106.2H0v21.2h52.9zM180 63.8h-21.2V85H180z" />
          </svg>
        ) :
        <img src={src} alt="" width={150} height={150} className="size-full object-cover grayscale" />}
    </span>
  )
}

export function BlogCover(props: BlogCoverProps) {
  const { template, title, label, font, pattern, object, figure, avatar, role } = props
  switch (template) {
    case "object":
      return (
        <Ground pattern={pattern} beam="54%">
          <ObjectArt art={object} size={640} className="top-1/2 -right-[70px] -translate-y-1/2" />
          <div className="absolute top-1/2 left-[80px] flex w-[560px] -translate-y-1/2 flex-col items-start gap-6">
            <Pill>{label}</Pill>
            <Title font={font} size={76}>{title}</Title>
          </div>
        </Ground>
      )
    case "tile":
      return (
        <Ground pattern={pattern} beam="30%">
          <Guides x={600} y={350} />
          <TileArt art={object} size={330} className="top-[185px] left-1/2 -translate-x-1/2" />
          <div className="absolute inset-x-0 top-[62px] flex flex-col items-center gap-4">
            <Pill>{label}</Pill>
            <Title font={font} size={44} className="text-center">{title}</Title>
          </div>
        </Ground>
      )
    case "headline":
      return (
        <Ground pattern={pattern} beam="30%">
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-7 px-28 text-center">
            <Pill>{label}</Pill>
            <Title font={font} size={84} className="max-w-[920px]">{title}</Title>
          </div>
        </Ground>
      )
    case "number":
      return (
        <Ground pattern={pattern} beam="30%">
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center">
            {label !== "" && <span className="text-[28px] font-medium tracking-[-0.02em] text-[#a8a8a8]">{label}</span>}
            <span
              className={cn(
                LIT_TEXT,
                "font-display text-[210px] leading-[0.95] font-normal tracking-[-0.03em] tabular-nums",
                "bg-[linear-gradient(180deg,#ffffff_15%,#a9a9ad_55%,#4c4c52)]"
              )}
            >
              {figure}
            </span>
            {title !== "" && <span className="mt-3 text-[26px] text-[#8c8c90]">{title.replace(/\*/g, "")}</span>}
          </div>
        </Ground>
      )
    case "interface":
      return (
        <Ground pattern={pattern} beam="45%">
          <Window />
          <div className="absolute top-1/2 left-[80px] flex w-[500px] -translate-y-1/2 flex-col items-start gap-6">
            <Pill>{label}</Pill>
            <Title font={font} size={70}>{title}</Title>
          </div>
        </Ground>
      )
    case "person":
      return (
        <Ground pattern={pattern} beam="30%">
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-7 text-center">
            <Avatar src={avatar} />
            <div className="grid gap-3">
              <Title font={font} size={64}>{title}</Title>
              {role !== "" && <span className="text-[20px] text-[#8c8c90]">{role}</span>}
            </div>
          </div>
        </Ground>
      )
  }
}
