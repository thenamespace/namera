import { type Author, type AuthorId, AUTHORS } from "./authors.ts"
import { ogImagePath } from "./site.ts"
import { blogSource } from "./source.ts"

/** Posts newest first. Drafts show in development and never ship. */
export const publishedPosts = () =>
  blogSource
    .getPages()
    .filter((page) => import.meta.env.DEV || !page.data.draft)
    .sort((a, b) => b.data.date.localeCompare(a.data.date))

type Post = ReturnType<typeof publishedPosts>[number]

/** Words in a post's body. */
export const wordCount = (post: Post): number =>
  post.data.structuredData.contents.map((block) => block.content).join(" ").split(/\s+/).filter(Boolean).length

/** Minutes to read a post at 230 words a minute, at least one. */
export const readingMinutes = (post: Post): number => Math.max(1, Math.round(wordCount(post) / 230))

export const postAuthors = (ids: ReadonlyArray<AuthorId>) =>
  ids.map((id) => {
    const author: Author = AUTHORS[id]
    return {
      id,
      name: author.name,
      kind: author.kind ?? "person",
      role: author.role,
      avatar: author.avatar,
      url: author.url ?? author.x ?? author.github,
      x: author.x
    }
  })

/** What a card, the search and a byline need of a post. Plain data, so it crosses from the server. */
export const postSummary = (post: Post) => ({
  url: post.url,
  title: post.data.title,
  description: post.data.description,
  date: post.data.date,
  category: post.data.category,
  featured: post.data.featured,
  cover: post.data.cover ?? ogImagePath(post.url),
  authors: postAuthors(post.data.authors),
  minutes: readingMinutes(post)
})

export type PostSummary = ReturnType<typeof postSummary>
