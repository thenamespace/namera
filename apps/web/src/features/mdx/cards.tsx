import { Link } from "@tanstack/react-router"
import type { ReactNode } from "react"

/** A grid of link cards in MDX, for section overviews and next steps. */
export function Cards({ children }: { readonly children: ReactNode }) {
  return <div className="my-6 grid gap-3 sm:grid-cols-2">{children}</div>
}

/** One link card: a title and a line of description. Internal links use the router. */
export function Card(
  { title, href, children }: { readonly title: string; readonly href: string; readonly children?: ReactNode }
) {
  const className =
    "group grid gap-1 rounded-2xl bg-ink-1 p-5 no-underline shadow-[inset_0_0_0_1px_var(--line-1)] transition-colors duration-(--duration-fast) hover:bg-ink-2 focus-visible:focus-ring"
  const body = (
    <>
      <span className="flex items-center justify-between gap-3 text-[15px] font-medium text-fg-1">
        {title}
        <span aria-hidden="true" className="text-fg-4 transition-transform group-hover:translate-x-0.5">›</span>
      </span>
      {children !== undefined && <span className="text-[14px] leading-relaxed text-fg-3 [&>p]:m-0">{children}</span>}
    </>
  )
  return href.startsWith("/")
    ? <Link to={href} className={className}>{body}</Link>
    : <a href={href} className={className}>{body}</a>
}
