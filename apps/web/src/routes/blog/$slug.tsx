import { createFileRoute, notFound } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { ArticleShell } from "../../features/content/article.tsx"
import { publishedPosts } from "../../lib/blog.ts"
import { blogContent } from "../../lib/content.tsx"
import { seo } from "../../lib/seo.ts"

const loadPost = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(({ data: slug }) => {
    const page = publishedPosts().find((post) => post.slugs[0] === slug)
    if (page === undefined) throw notFound()
    const { title, description, date, authors } = page.data
    return { path: page.path, url: page.url, title, description, date, authors }
  })

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const data = await loadPost({ data: params.slug })
    await blogContent.preload(data.path)
    return data
  },
  head: ({ loaderData }) =>
    loaderData === undefined
      ? {}
      : seo({
        title: loaderData.title,
        description: loaderData.description,
        path: loaderData.url,
        type: "article",
        publishedTime: loaderData.date
      }),
  component: PostPage
})

const dateFormat = new Intl.DateTimeFormat("en", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })

function PostPage() {
  const post = Route.useLoaderData()
  return (
    <ArticleShell
      eyebrow="Blog"
      title={post.title}
      lede={post.description}
      meta={
        <p className="m-0 font-mono text-[12px] text-fg-4">
          <time dateTime={post.date}>{dateFormat.format(new Date(post.date))}</time>, by {post.authors.join(", ")}
        </p>
      }
    >
      {blogContent.useContent(post.path)}
    </ArticleShell>
  )
}
