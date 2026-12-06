import type { ReactNode } from "react"
import { Eyebrow } from "../landing/primitives.tsx"
import { Footer } from "../shell/footer.tsx"

/** The frame of a content page outside the docs (a policy, a project, a post): header block, body, footer. */
export function ArticleShell(
  { eyebrow, title, lede, meta, children }: {
    readonly eyebrow: string
    readonly title: ReactNode
    readonly lede?: ReactNode
    readonly meta?: ReactNode
    readonly children: ReactNode
  }
) {
  return (
    <>
      <main id="main" className="mx-auto w-full max-w-3xl px-5 pt-16 pb-28 sm:px-8">
        <header className="mb-12 grid gap-5 border-b border-line-1 pb-10">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="m-0 font-sans text-[clamp(34px,4.6vw,52px)] leading-[1.05] font-medium tracking-[-0.04em] text-balance text-fg-1">
            {title}
          </h1>
          {lede !== undefined && <p className="m-0 text-[18px] leading-relaxed text-fg-2">{lede}</p>}
          {meta}
        </header>
        {children}
      </main>
      <Footer />
    </>
  )
}

/** The frame of a collection index: heading block and a grid. */
export function IndexShell(
  { eyebrow, title, lede, children }: {
    readonly eyebrow: string
    readonly title: ReactNode
    readonly lede: ReactNode
    readonly children: ReactNode
  }
) {
  return (
    <>
      <main id="main" className="mx-auto w-full max-w-7xl px-5 pt-16 pb-28 sm:px-8">
        <header className="mb-14 grid max-w-3xl gap-5">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="m-0 font-display text-[clamp(44px,6vw,72px)] leading-[1] tracking-[-0.01em] text-fg-1 [&_em]:italic">
            {title}
          </h1>
          <p className="m-0 text-[18px] leading-relaxed text-fg-2">{lede}</p>
        </header>
        {children}
      </main>
      <Footer />
    </>
  )
}
