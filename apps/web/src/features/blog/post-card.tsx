import { cn } from "@namera-ai/ui/lib/cn"
import { Link } from "@tanstack/react-router"
import type { PostSummary } from "../../lib/blog.ts"
import { Byline } from "./byline.tsx"

/** A post as a card: its cover, title and byline. `large` for the featured row. */
export function PostCard({ post, large = false }: { readonly post: PostSummary; readonly large?: boolean }) {
  return (
    <Link to={post.url} className="group grid content-start gap-5 no-underline focus-visible:focus-ring">
      <span className="relative block overflow-hidden rounded-[20px] bg-ink-1 after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-hairline after:transition-shadow group-hover:after:shadow-[inset_0_0_0_1px_var(--line-3)]">
        <img
          src={post.cover}
          alt=""
          width={1200}
          height={630}
          loading={large ? "eager" : "lazy"}
          decoding="async"
          className="aspect-[1200/630] w-full object-cover transition-transform duration-700 ease-(--ease-glide) group-hover:scale-[1.015]"
        />
      </span>
      <span className="grid gap-3">
        <span
          className={cn(
            "font-medium tracking-[-0.035em] text-balance text-fg-1",
            large ? "text-[clamp(24px,2.6vw,34px)] leading-[1.12]" : "text-[20px] leading-[1.25]"
          )}
        >
          {post.title}
        </span>
        <Byline authors={post.authors} date={post.date} size={large ? 26 : 22} />
      </span>
    </Link>
  )
}
