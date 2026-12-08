import { CopyButton } from "@namera-ai/ui/code/copy-button"
import { cn } from "@namera-ai/ui/lib/cn"
import { type ComponentProps, type ReactNode, useEffect, useRef, useState } from "react"
import { track } from "../../lib/analytics/client.ts"
import type { Location } from "../../lib/analytics/events.ts"

/** A landing section: the page's measure and vertical rhythm. Children may shrink, so wide code scrolls inside. */
export function Section({ className, ...props }: ComponentProps<"section">) {
  return (
    <section
      className={cn("mx-auto w-full max-w-6xl px-5 py-24 sm:px-8 md:py-32 [&>*]:min-w-0", className)}
      {...props}
    />
  )
}

/** Small mono caps over a heading. */
export function Eyebrow({ className, ...props }: ComponentProps<"span">) {
  return <span className={cn("font-mono text-label text-fg-3 uppercase", className)} {...props} />
}

/** White fading to half-white, as Resend sets its headings. */
export const gradientText =
  "bg-[linear-gradient(to_right_bottom,#ffffff_30%,rgb(255_255_255/0.5))] bg-clip-text text-transparent"

/** The serif display heading; wrap one word in `<em>` for the italic. */
export function Display(
  { as: Tag = "h2", className, children, ...props }: ComponentProps<"h2"> & { readonly as?: "h1" | "h2" }
) {
  return (
    <Tag
      className={cn(
        "m-0 pb-[0.08em] font-display text-[clamp(48px,7vw,92px)] leading-[0.96] tracking-[-0.015em] text-balance [&_em]:italic",
        gradientText,
        className
      )}
      {...props}
    >
      {children}
    </Tag>
  )
}

/** Words in a heading lit in the accent, like Resend's "this morning". */
export function Highlight({ children }: { readonly children: ReactNode }) {
  return <span className="bg-[linear-gradient(90deg,#c3bbff,#8f7dff)] bg-clip-text text-transparent">{children}</span>
}

/** The section tiles recorded as looping videos (the uikit art studio's `?render=tile:<kind>`). */
export type TileKind = "mcp" | "passkey" | "sdk"

/**
 * A 3D object tile above a section title, as a recorded loop rather than a live canvas, so the page runs no WebGL
 * for it. Its still holds the place; the video loads once the tile nears the screen and fades in when it plays.
 * Under reduced motion only the still shows. The recording includes the tile's glow, a sixth of its size past each
 * edge, on the page's black.
 */
export function Tile3D({ kind, size = 104 }: { readonly kind: TileKind; readonly size?: number }) {
  const box = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  const [playing, setPlaying] = useState(false)
  useEffect(() => {
    const element = box.current
    if (element === null || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting !== true) return
      observer.disconnect()
      setNear(true)
    }, { rootMargin: "300px" })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  const frame = "absolute -inset-[16%] size-[132%] max-w-none"
  return (
    <div ref={box} aria-hidden="true" className="relative" style={{ width: size, height: size }}>
      <img src={`/tiles/${kind}.webp`} alt="" width={410} height={410} loading="lazy" className={frame} />
      {near && (
        <video
          src={`/tiles/${kind}.mp4`}
          width={410}
          height={410}
          autoPlay
          muted
          loop
          playsInline
          disablePictureInPicture
          onPlaying={() => setPlaying(true)}
          className={cn(frame, "transition-opacity duration-300", playing ? "opacity-100" : "opacity-0")}
        />
      )}
    </div>
  )
}

/** A section opener: optional 3D object, one short heading, one or two plain lines. */
export function SectionTitle(
  { title, lede, tile, align = "center", className, children }: {
    readonly title: ReactNode
    readonly lede?: ReactNode
    readonly tile?: TileKind
    readonly align?: "center" | "start"
    readonly className?: string
    readonly children?: ReactNode
  }
) {
  return (
    <div
      className={cn(
        "grid gap-5",
        align === "center" && "mx-auto max-w-2xl justify-items-center text-center",
        className
      )}
    >
      {tile !== undefined && <Tile3D kind={tile} />}
      <h2
        className={cn(
          "m-0 pb-[0.06em] font-sans text-[clamp(34px,4.6vw,52px)] leading-[1.06] font-medium tracking-[-0.045em] text-balance",
          gradientText
        )}
      >
        {title}
      </h2>
      {lede !== undefined && (
        <p className="m-0 max-w-[56ch] text-[16.5px] leading-relaxed text-pretty text-fg-2">{lede}</p>
      )}
      {children}
    </div>
  )
}

/** The install command with a copy button. */
export function InstallPill(
  { command, className, location = "section" }: {
    readonly command: string
    readonly className?: string
    /** Where it sits, for analytics. */
    readonly location?: Location
  }
) {
  return (
    <div
      className={cn(
        "inline-flex h-11 items-center gap-3 rounded-xl bg-[#0c0c0e] ps-4 pe-1.5 font-mono text-[13px] text-fg-1 shadow-[inset_0_0_0_1px_var(--line-2)]",
        className
      )}
    >
      <span aria-hidden="true" className="text-fg-4">$</span>
      <code>{command}</code>
      <CopyButton
        value={command}
        label="Copy install command"
        onCopied={() => track("install_command_copied", { location, command })}
      />
    </div>
  )
}

/** "Learn more" with a chevron, as under Resend's feature cards. */
export function MoreLink({ href, children = "Learn more" }: { readonly href: string; readonly children?: ReactNode }) {
  return (
    <a href={href} data-cta="learn-more" className="group inline-flex items-center gap-1 text-[14px] text-fg-1">
      {children}
      <span
        aria-hidden="true"
        className="text-fg-3 transition-transform duration-(--duration-fast) group-hover:translate-x-0.5"
      >
        ›
      </span>
    </a>
  )
}
