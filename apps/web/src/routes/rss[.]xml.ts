import { createFileRoute } from "@tanstack/react-router"
import { Feed } from "feed"
import { postAuthors, publishedPosts } from "../lib/blog.ts"
import { PAGE_CACHE } from "../lib/cache.ts"
import { absoluteUrl, site } from "../lib/site.ts"

export const Route = createFileRoute("/rss.xml")({
  server: {
    handlers: {
      GET: () => {
        const feed = new Feed({
          title: "Namera blog",
          description: "Notes on agent permissions, smart accounts and building Namera.",
          id: absoluteUrl("/blog"),
          link: absoluteUrl("/blog"),
          language: "en",
          copyright: `© ${new Date().getFullYear()} Namera`,
          feedLinks: { rss: absoluteUrl("/rss.xml") }
        })
        for (const post of publishedPosts()) {
          feed.addItem({
            title: post.data.title,
            id: absoluteUrl(post.url),
            link: absoluteUrl(post.url),
            description: post.data.description ?? site.description,
            date: new Date(post.data.updated ?? post.data.date),
            published: new Date(post.data.date),
            author: postAuthors(post.data.authors).map(({ name }) => ({ name })),
            category: [{ name: post.data.category }]
          })
        }
        return new Response(feed.rss2(), {
          headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": PAGE_CACHE }
        })
      }
    }
  }
})
