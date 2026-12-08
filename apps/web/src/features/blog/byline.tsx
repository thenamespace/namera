import { Mark } from "@namera-ai/ui/components/brand/mark"
import { cn } from "@namera-ai/ui/lib/cn"
import type { PostSummary } from "../../lib/blog.ts"
import { formatDate } from "./format.ts"

function Avatar({ author, size }: { readonly author: PostSummary["authors"][number]; readonly size: number }) {
  return (
    <span
      className="grid shrink-0 place-items-center overflow-hidden rounded-full bg-ink-2 text-fg-1 ring-2 ring-ink-0"
      style={{ width: size, height: size }}
    >
      {author.avatar === undefined ?
        <Mark size={size * 0.42} /> :
        <img src={author.avatar} alt="" width={size} height={size} className="size-full object-cover" />}
    </span>
  )
}

/** Who wrote a post and when: stacked avatars, names, the date, and the reading time when given. */
export function Byline(
  { authors, date, minutes, size = 24, className }: {
    readonly authors: PostSummary["authors"]
    /** Leave out to show only the authors. */
    readonly date?: string
    readonly minutes?: number
    readonly size?: number
    readonly className?: string
  }
) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[14px] text-fg-3", className)}>
      <span className="flex -space-x-1.5">
        {authors.map((author) => <Avatar key={author.id} author={author} size={size} />)}
      </span>
      <span className="text-fg-1">{authors.map((author) => author.name).join(", ")}</span>
      {date !== undefined && (
        <>
          <span aria-hidden="true" className="size-[3px] rounded-full bg-fg-4" />
          <time dateTime={date}>{formatDate(date)}</time>
        </>
      )}
      {minutes !== undefined && (
        <>
          <span aria-hidden="true" className="size-[3px] rounded-full bg-fg-4" />
          <span>{minutes} min read</span>
        </>
      )}
    </div>
  )
}
