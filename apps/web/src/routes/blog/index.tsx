import { Icon } from "@namera-ai/ui/icons/icon"
import { NotificationIcon, SearchIcon } from "@namera-ai/ui/icons/set"
import { cn } from "@namera-ai/ui/lib/cn"
import { createFileRoute, Link } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { lazy, Suspense, useCallback, useEffect, useState } from "react"
import { PostCard } from "../../features/blog/post-card.tsx"
import { Footer } from "../../features/shell/footer.tsx"
import { track } from "../../lib/analytics/client.ts"
import { postSummary, publishedPosts } from "../../lib/blog.ts"
import { seo } from "../../lib/seo.ts"
import { absoluteUrl } from "../../lib/site.ts"
import { blogCategories, type BlogCategory } from "../../lib/taxonomy.ts"

const BlogSearch = lazy(() => import("../../features/blog/blog-search.tsx").then((m) => ({ default: m.BlogSearch })))

const listPosts = createServerFn({ method: "GET" }).handler(() => publishedPosts().map(postSummary))

type Filter = "all" | BlogCategory
const isFilter = (value: unknown): value is Filter => value === "all" || blogCategories.includes(value as BlogCategory)

export const Route = createFileRoute("/blog/")({
  validateSearch: (search: Record<string, unknown>): { category?: Filter } =>
    isFilter(search["category"]) ? { category: search["category"] } : {},
  loader: () => listPosts(),
  head: () => ({
    ...seo({
      title: "Blog",
      description: "Notes on agent permissions, smart accounts and building Namera.",
      path: "/blog",
      keywords: ["Namera blog", "AI agent security", "agent wallets", "engineering"],
      jsonLd: { "@context": "https://schema.org", "@type": "Blog", name: "Namera blog", url: absoluteUrl("/blog") }
    })
  }),
  component: BlogIndex
})

const label = (filter: Filter) => filter.charAt(0).toUpperCase() + filter.slice(1)

function BlogIndex() {
  const posts = Route.useLoaderData()
  const { category } = Route.useSearch()
  const [searching, setSearching] = useState(false)
  const [searchMounted, setSearchMounted] = useState(false)
  const openSearch = useCallback(() => {
    setSearchMounted(true)
    setSearching(true)
    track("blog_search_opened", {})
  }, [])
  // "/" opens the blog's search, as on most blogs; ⌘K stays the site search.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (event.key !== "/" || target?.closest("input, textarea, [contenteditable]")) return
      event.preventDefault()
      openSearch()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [openSearch])

  const filters: ReadonlyArray<Filter> = ["all", ...blogCategories]
  const active: Filter = category ?? "all"
  // All leads with up to two featured posts, large; a category lists its posts newest first.
  const top = active === "all" ? posts.filter((post) => post.featured).slice(0, 2) : []
  const rest = active === "all"
    ? posts.filter((post) => !top.includes(post))
    : posts.filter((post) => post.category === active)

  return (
    <>
      <main id="main" className="mx-auto w-full max-w-7xl px-5 pt-16 pb-28 sm:px-8">
        <header className="flex flex-wrap items-end justify-between gap-6">
          <h1 className="m-0 font-display text-[clamp(56px,7vw,96px)] leading-none tracking-[-0.01em] text-fg-1">
            Blog
          </h1>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openSearch}
              className="flex h-10 w-[min(260px,52vw)] cursor-pointer items-center gap-2.5 rounded-xl bg-ink-0 px-3 text-left text-[14px] text-fg-3 shadow-hairline transition-colors hover:text-fg-2 focus-visible:focus-ring"
            >
              <Icon icon={SearchIcon} size={15} />
              Search…
              <kbd className="ml-auto rounded-md bg-ink-2 px-1.5 font-sans text-[11px] text-fg-3">/</kbd>
            </button>
            <a
              href="/rss.xml"
              onClick={() => track("blog_subscribe_clicked", { location: "blog" })}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-ink-0 px-3.5 text-[14px] font-medium text-fg-1 no-underline shadow-hairline transition-colors hover:bg-ink-1 focus-visible:focus-ring"
            >
              <Icon icon={NotificationIcon} size={15} />
              Subscribe
            </a>
          </div>
        </header>

        <nav aria-label="Categories" className="mt-12 flex flex-wrap gap-2">
          {filters.map((filter) => (
            <Link
              key={filter}
              to="/blog"
              search={filter === "all" ? {} : { category: filter }}
              aria-current={filter === active ? "page" : undefined}
              onClick={() => track("blog_category_selected", { category: filter })}
              className={cn(
                "rounded-full px-4 py-1.5 text-[14px] no-underline transition-colors focus-visible:focus-ring",
                filter === active ? "bg-fg-1 text-ink-0" : "text-fg-2 shadow-hairline hover:text-fg-1"
              )}
            >
              {label(filter)}
            </Link>
          ))}
        </nav>

        {top.length === 0 && rest.length === 0 && (
          <p className="mt-16 text-fg-3">
            {active === "all" ? "The first posts are on their way." : `No ${active} posts yet.`}
          </p>
        )}

        {top.length > 0 && (
          <div className="mt-10 grid gap-x-8 gap-y-14 md:grid-cols-2">
            {top.map((post) => <PostCard key={post.url} post={post} large />)}
          </div>
        )}

        {rest.length > 0 && (
          <section className="mt-20 grid gap-8">
            {top.length > 0 && (
              <h2 className="m-0 text-[22px] font-medium tracking-[-0.03em] text-fg-1">Latest posts</h2>
            )}
            <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((post) => <PostCard key={post.url} post={post} />)}
            </div>
          </section>
        )}
      </main>
      <Footer />
      {searchMounted && (
        <Suspense fallback={null}>
          <BlogSearch open={searching} onOpenChange={setSearching} posts={posts} />
        </Suspense>
      )}
    </>
  )
}
