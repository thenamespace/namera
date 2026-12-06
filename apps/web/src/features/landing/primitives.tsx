import { CopyButton } from "@namera-ai/ui/code/copy-button"
import { cn } from "@namera-ai/ui/lib/cn"
import type { ComponentProps, ReactNode } from "react"

/** A landing section: the page's measure, vertical rhythm, and an optional `id` for in-page links. */
export function Section({ className, ...props }: ComponentProps<"section">) {
  return (
    <section
      className={cn("mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 md:py-28 [&>*]:min-w-0", className)}
      {...props}
    />
  )
}

/** Small mono caps over a heading. */
export function Eyebrow({ className, ...props }: ComponentProps<"span">) {
  return <span className={cn("font-mono text-label text-fg-3 uppercase", className)} {...props} />
}

/** The serif display heading; wrap one word in `<em>` for the italic. */
export function Display(
  { as: Tag = "h2", className, children, ...props }: ComponentProps<"h2"> & { readonly as?: "h1" | "h2" }
) {
  return (
    <Tag
      className={cn(
        "m-0 font-display text-[clamp(44px,6.4vw,88px)] leading-[0.98] tracking-[-0.015em] text-balance text-fg-1 [&_em]:italic",
        className
      )}
      {...props}
    >
      {children}
    </Tag>
  )
}

/** A section heading in the sans face, for the sections under the hero. */
export function Heading({ className, children, ...props }: ComponentProps<"h2">) {
  return (
    <h2
      className={cn(
        "m-0 font-sans text-[clamp(28px,3.4vw,40px)] leading-[1.1] font-medium tracking-[-0.035em] text-balance text-fg-1",
        className
      )}
      {...props}
    >
      {children}
    </h2>
  )
}

/** One or two lines under a heading. */
export function Lede({ className, ...props }: ComponentProps<"p">) {
  return (
    <p className={cn("m-0 max-w-[56ch] text-[17px] leading-relaxed text-pretty text-fg-2", className)} {...props} />
  )
}

/** The install command with a copy button. */
export function InstallPill({ command, className }: { readonly command: string; readonly className?: string }) {
  return (
    <div
      className={cn(
        "inline-flex h-10 items-center gap-3 rounded-xl bg-control ps-3.5 pe-1.5 font-mono text-[13px] text-fg-1 shadow-[inset_0_0_0_1px_var(--line-2)]",
        className
      )}
    >
      <span aria-hidden="true" className="text-fg-4">$</span>
      <code>{command}</code>
      <CopyButton value={command} label="Copy install command" />
    </div>
  )
}

/** A header block for a section: eyebrow, heading, lede. */
export function SectionHeader(
  { eyebrow, title, lede, className }: {
    readonly eyebrow?: string
    readonly title: ReactNode
    readonly lede?: ReactNode
    readonly className?: string
  }
) {
  return (
    <div className={cn("grid gap-4", className)}>
      {eyebrow !== undefined && <Eyebrow>{eyebrow}</Eyebrow>}
      <Heading>{title}</Heading>
      {lede !== undefined && <Lede>{lede}</Lede>}
    </div>
  )
}

/** A section opener in Resend's manner: one short heading, one or two plain lines under it. */
export function SectionTitle(
  { title, lede, align = "center", className }: {
    readonly title: ReactNode
    readonly lede?: ReactNode
    readonly align?: "center" | "start"
    readonly className?: string
  }
) {
  return (
    <div
      className={cn(
        "grid gap-4",
        align === "center" && "mx-auto max-w-2xl justify-items-center text-center",
        className
      )}
    >
      <h2 className="m-0 font-sans text-[clamp(32px,4.2vw,48px)] leading-[1.08] font-medium tracking-[-0.04em] text-balance text-fg-1">
        {title}
      </h2>
      {lede !== undefined && (
        <p className="m-0 max-w-[52ch] text-[17px] leading-relaxed text-pretty text-fg-2">{lede}</p>
      )}
    </div>
  )
}
