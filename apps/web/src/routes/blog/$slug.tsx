import { createFileRoute, Link, notFound } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { Byline } from "../../features/blog/byline.tsx"
import { formatLongDate } from "../../features/blog/format.ts"
import { PostCard } from "../../features/blog/post-card.tsx"
import { Footer } from "../../features/shell/footer.tsx"
import { postSummary, publishedPosts, wordCount } from "../../lib/blog.ts"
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
      tags: page.data.tags,
      words: wordCount(page),
      ownCover: page.data.cover,
      more: more.map(postSummary)
    }
  })

type Post = Awaited<ReturnType<typeof loadPost>>

/** schema.org for a post: the article itself and the trail to it, as one graph. */
function structuredData(post: Post) {
  const url = absoluteUrl(post.url)
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        url,
        mainEntityOfPage: url,
        headline: post.title,
        description: post.description,
        inLanguage: "en",
        articleSection: post.category,
        keywords: post.tags.join(", "),
        wordCount: post.words,
        timeRequired: `PT${post.minutes}M`,
        datePublished: post.date,
        dateModified: post.updated ?? post.date,
        image: { "@type": "ImageObject", url: absoluteUrl(post.cover), width: 1200, height: 630 },
        author: post.authors.map((author) => ({
          "@type": author.kind === "organization" ? "Organization" : "Person",
          name: author.name,
          ...(author.url === undefined ? {} : { url: author.url })
        })),
        publisher: {
          "@type": "Organization",
          name: site.name,
          url: site.url,
          logo: { "@type": "ImageObject", url: absoluteUrl("/apple-touch-icon.png"), width: 180, height: 180 }
        },
        isPartOf: { "@type": "Blog", name: `${site.name} blog`, url: absoluteUrl("/blog") }
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: site.name, item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "Blog", item: absoluteUrl("/blog") },
          { "@type": "ListItem", position: 3, name: post.title, item: url }
        ]
      }
    ]
  }
}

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
      jsonLd: structuredData(post)
    }),
  component: PostPage
})

function PostPage() {
  const post = Route.useLoaderData()
  return (
    <>
      <main id="main" className="w-full px-5 pt-12 pb-28 sm:px-8">
        <nav aria-label="Breadcrumb" className="mx-auto max-w-7xl">
          <Link
            to="/blog"
            className="inline-flex items-center gap-1.5 text-[15px] text-fg-2 no-underline transition-colors hover:text-fg-1"
          >
            <span aria-hidden="true">‹</span> All posts
          </Link>
        </nav>

        <article className="mt-14">
          <header className="mx-auto grid max-w-4xl justify-items-center gap-6 text-center">
            <p className="m-0 text-[15px] text-fg-3">
              <time dateTime={post.date}>{formatLongDate(post.date)}</time>
              {post.updated !== undefined && (
                <>
                  {", updated "}
                  <time dateTime={post.updated}>{formatLongDate(post.updated)}</time>
                </>
              )}
            </p>
            <h1 className="m-0 bg-[linear-gradient(to_right_bottom,#fff_30%,rgb(255_255_255/0.55))] bg-clip-text pb-[0.08em] font-display text-[clamp(40px,6vw,80px)] leading-[1.04] font-normal tracking-[-0.012em] text-balance text-transparent">
              {post.title}
            </h1>
            {post.description !== undefined && (
              <p className="m-0 max-w-[46ch] text-[18px] leading-relaxed text-balance text-fg-2">{post.description}</p>
            )}
            <address className="not-italic">
              <Byline authors={post.authors} size={28} className="justify-center" />
            </address>
          </header>

          <figure className="mx-auto mt-14 max-w-5xl">
            <img
              src={post.cover}
              alt={post.title}
              width={1200}
              height={630}
              fetchPriority="high"
              className="aspect-[1200/630] w-full rounded-[24px] object-cover shadow-hairline"
            />
          </figure>

          <div className="mx-auto mt-14 max-w-[680px]">{blogContent.useContent(post.path)}</div>

          {post.tags.length > 0 && (
            <footer className="mx-auto mt-14 flex max-w-[680px] flex-wrap gap-2 border-t border-line-1 pt-8">
              {post.tags.map((tag) => (
                <span key={tag} className="rounded-full px-3 py-1 text-[13px] text-fg-3 shadow-hairline">{tag}</span>
              ))}
            </footer>
          )}
        </article>

        {post.more.length > 0 && (
          <aside
            aria-labelledby="more-posts"
            className="mx-auto mt-28 grid max-w-7xl gap-8 border-t border-line-1 pt-14"
          >
            <h2 id="more-posts" className="m-0 text-[22px] font-medium tracking-[-0.03em] text-fg-1">More posts</h2>
            <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {post.more.map((other) => <PostCard key={other.url} post={other} />)}
            </div>
          </aside>
        )}
      </main>
      <Footer />
    </>
  )
}
