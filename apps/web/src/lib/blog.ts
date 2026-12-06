import { blogSource } from "./source.ts"

/** Posts newest first. Drafts show in development and never ship. */
export const publishedPosts = () =>
  blogSource
    .getPages()
    .filter((page) => import.meta.env.DEV || !page.data.draft)
    .sort((a, b) => b.data.date.localeCompare(a.data.date))
