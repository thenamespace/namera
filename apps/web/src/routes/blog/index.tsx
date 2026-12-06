import { createFileRoute, Link } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { IndexShell } from "../../features/content/article.tsx"
import { publishedPosts } from "../../lib/blog.ts"
import { seo } from "../../lib/seo.ts"

const listPosts = createServerFn({ method: "GET" }).handler(() =>
  publishedPosts().map((page) => ({
    url: page.url,
    title: page.data.title,
    description: page.data.description,
    date: page.data.date
  }))
)

export const Route = createFileRoute("/blog/")({
  loader: () => listPosts(),
  head: () =>
    seo({
      title: "Blog",
      description: "Notes on agent permissions, smart accounts and building Namera.",
      path: "/blog"
    }),
  component: BlogIndex
})

const dateFormat = new Intl.DateTimeFormat("en", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })

function BlogIndex() {
  const posts = Route.useLoaderData()
  return (
    <IndexShell
      eyebrow="Blog"
      title={
        <>
          Notes <em>from</em> the build.
        </>
      }
      lede="Agent permissions, smart accounts, and how Namera is made."
    >
      <div className="grid max-w-3xl">
        {posts.length === 0 && <p className="text-fg-3">The first posts are on their way.</p>}
        {posts.map((post) => (
          <Link key={post.url} to={post.url} className="group grid gap-2 border-t border-line-1 py-7">
            <time dateTime={post.date} className="font-mono text-[12px] text-fg-4">
              {dateFormat.format(new Date(post.date))}
            </time>
            <span className="font-sans text-[22px] font-medium tracking-[-0.02em] text-fg-1 group-hover:underline">
              {post.title}
            </span>
            {post.description !== undefined && <span className="text-fg-2">{post.description}</span>}
          </Link>
        ))}
      </div>
    </IndexShell>
  )
}
