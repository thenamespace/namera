import type { ReactNode } from "react"

export interface DocPageProps {
  readonly eyebrow?: string
  readonly title: ReactNode
  readonly lede?: ReactNode
  readonly children?: ReactNode
}

/** A kit page: eyebrow, serif title with one italic word, one-line lede, then sections. Keep words few. */
export function DocPage({ eyebrow, title, lede, children }: DocPageProps) {
  return (
    <article className="mx-auto grid max-w-5xl overflow-x-clip gap-16 px-5 pt-16 pb-32 sm:px-10 [&>*]:min-w-0">
      <header className="grid gap-4">
        {eyebrow !== undefined && <span className="font-mono text-label text-fg-3 uppercase">{eyebrow}</span>}
        <h1 className="text-fg-1 pb-[0.06em] font-display text-[clamp(44px,5.2vw,64px)] leading-[1.02] tracking-[-0.01em] [&_em]:italic">
          {title}
        </h1>
        {lede !== undefined && <p className="max-w-[58ch] text-[17px] leading-relaxed text-fg-2">{lede}</p>}
      </header>
      {children}
    </article>
  )
}
