import { createFileRoute, Link, notFound } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { Byline } from "../../features/blog/byline.tsx"
import { PostCard } from "../../features/blog/post-card.tsx"
import { Footer } from "../../features/shell/footer.tsx"
import { postSummary, publishedPosts } from "../../lib/blog.ts"
import { blogContent } from "../../lib/content.tsx"
import { seo } from "../../lib/seo.ts"
import { absoluteUrl, site } from "../../lib/site.ts"

const loadPost = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(({ data: slug }) => {
    const posts = publishedPosts()
    const page = posts.find((post) => post.slugs[0] === slug)
    if (page === undefined) throw notFound()
    // Three more to read next: the same category first, then the newest.
    const others = posts.filter((post) => post !== page)
    const more = [
      ...others.filter((post) => post.data.category === page.data.category),
      ...others.filter((post) => post.data.category !== page.data.category)
    ].slice(0, 3)
    return {
      ...postSummary(page),
      path: page.path,
      updated: page.data.updated,
      ownCover: page.data.cover,
      more: more.map(postSummary)
    }
  })

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const data = await loadPost({ data: params.slug })
    await blogContent.preload(data.path)
    return data
  },
  head: ({ loaderData: post }) =>
    post === undefined ? {} : seo({
      title: post.title,
      description: post.description,
      path: post.url,
      type: "article",
      publishedTime: post.date,
      modifiedTime: post.updated,
      authors: post.authors.map((author) => author.name),
      section: post.category,
      ...(post.ownCover === undefined ? {} : { image: post.ownCover }),
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: post.title,
        description: post.description,
        image: absoluteUrl(post.cover),
        datePublished: post.date,
        dateModified: post.updated ?? post.date,
        articleSection: post.category,
        author: post.authors.map((author) => ({ "@type": "Person", name: author.name })),
        publisher: { "@type": "Organization", name: site.name, url: site.url },
        mainEntityOfPage: absoluteUrl(post.url)
      }
    }),
  component: PostPage
})

function PostPage() {
  const post = Route.useLoaderData()
  return (
    <>
      <main id="main" className="w-full px-5 pt-14 pb-28 sm:px-8">
        <article className="mx-auto max-w-3xl">
          <div className="flex items-center gap-3 text-[14px]">
            <Link to="/blog" className="text-fg-3 no-underline transition-colors hover:text-fg-1">
              <span aria-hidden="true">‹</span> Blog
            </Link>
            <Link
              to="/blog"
              search={{ category: post.category }}
              className="rounded-full px-2.5 py-0.5 text-[12.5px] text-fg-2 capitalize no-underline shadow-hairline transition-colors hover:text-fg-1"
            >
              {post.category}
            </Link>
          </div>
          <h1 className="mt-8 mb-0 font-sans text-[clamp(36px,5vw,56px)] leading-[1.06] font-medium tracking-[-0.045em] text-balance text-fg-1">
            {post.title}
          </h1>
          {post.description !== undefined && (
            <p className="mt-5 mb-0 text-[19px] leading-relaxed text-fg-2">{post.description}</p>
          )}
          <Byline authors={post.authors} date={post.date} minutes={post.minutes} size={30} className="mt-8" />
        </article>

        <img
          src={post.cover}
          alt=""
          width={1200}
          height={630}
          className="mx-auto mt-12 aspect-[1200/630] w-full max-w-5xl rounded-[24px] object-cover shadow-hairline"
        />

        <div className="mx-auto mt-14 max-w-3xl">{blogContent.useContent(post.path)}</div>

        {post.more.length > 0 && (
          <section className="mx-auto mt-28 grid max-w-7xl gap-8 border-t border-line-1 pt-14">
            <h2 className="m-0 text-[22px] font-medium tracking-[-0.03em] text-fg-1">More posts</h2>
            <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {post.more.map((other) => <PostCard key={other.url} post={other} />)}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  )
}
