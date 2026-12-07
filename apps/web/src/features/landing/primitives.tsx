import { CopyButton } from "@namera-ai/ui/code/copy-button"
import { cn } from "@namera-ai/ui/lib/cn"
import type { ObjectKind } from "@namera-ai/ui/three/objects"
import { type ComponentProps, lazy, type ReactNode, Suspense } from "react"
import { LazyMount } from "./lazy-mount.tsx"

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

const IconTile = lazy(() => import("@namera-ai/ui/three/icon-tile").then((module) => ({ default: module.IconTile })))

/** A rendered 3D object above a section title. It holds its box while the 3D loads, so nothing shifts. */
export function Tile3D({ kind, size = 104 }: { readonly kind: ObjectKind; readonly size?: number }) {
  const slot = <div style={{ width: size, height: size }} />
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <LazyMount margin="300px" fallback={slot}>
        <Suspense fallback={slot}>
          <IconTile kind={kind} size={size} idle standalone />
        </Suspense>
      </LazyMount>
    </div>
  )
}

/** A section opener: optional 3D object, one short heading, one or two plain lines. */
export function SectionTitle(
  { title, lede, tile, align = "center", className, children }: {
    readonly title: ReactNode
    readonly lede?: ReactNode
    readonly tile?: ObjectKind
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

/**
 * A card with a light edge: brighter along the top, fading down the sides, and a faint pool of light at the top
 * centre. The landing page's surfaces; quieter than a glow, more lit than a flat panel.
 */
export function GlowCard({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "relative isolate overflow-hidden rounded-[20px] bg-[#0a0a0c]",
        "before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:p-px",
        "before:bg-[linear-gradient(180deg,rgb(255_255_255/0.1),rgb(255_255_255/0.05)_40%,rgb(255_255_255/0.04))]",
        "before:[mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)]",
        "after:pointer-events-none after:absolute after:inset-x-0 after:top-0 after:-z-1 after:h-40",
        "after:bg-[radial-gradient(50%_100%_at_50%_0%,rgb(255_255_255/0.025),transparent)]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

/** The install command with a copy button. */
export function InstallPill({ command, className }: { readonly command: string; readonly className?: string }) {
  return (
    <div
      className={cn(
        "inline-flex h-11 items-center gap-3 rounded-xl bg-[#0c0c0e] ps-4 pe-1.5 font-mono text-[13px] text-fg-1 shadow-[inset_0_0_0_1px_var(--line-2)]",
        className
      )}
    >
      <span aria-hidden="true" className="text-fg-4">$</span>
      <code>{command}</code>
      <CopyButton value={command} label="Copy install command" />
    </div>
  )
}

/** "Learn more" with a chevron, as under Resend's feature cards. */
export function MoreLink({ href, children = "Learn more" }: { readonly href: string; readonly children?: ReactNode }) {
  return (
    <a href={href} className="group inline-flex items-center gap-1 text-[14px] text-fg-1">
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
