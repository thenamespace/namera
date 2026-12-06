import type * as PageTree from "fumadocs-core/page-tree"
import browserCollections from "../../../.source/browser.ts"
import { site } from "../../lib/site.ts"
import { mdxComponents } from "../mdx/components.tsx"
import { DocsLayout } from "./docs-layout.tsx"
import { PageActions } from "./page-actions.tsx"
import { Toc } from "./toc.tsx"

export interface DocsContentProps {
  readonly tree: PageTree.Root
  readonly url: string
  /** The file's path in `content/docs`, for the edit link. */
  readonly path: string
}

/** A docs page: its compiled MDX, loaded on demand, in the docs layout with its table of contents. */
export const docsContent = browserCollections.docs.createClientLoader<DocsContentProps>({
  id: "docs",
  component: ({ default: Body, toc, frontmatter }, { tree, url, path }) => (
    <DocsLayout tree={tree} aside={<Toc toc={toc} />}>
      <main id="main">
        <article className="max-w-[72ch]">
          <header className="mb-10 grid gap-4 border-b border-line-1 pb-8">
            <h1 className="m-0 font-sans text-[clamp(32px,4vw,44px)] leading-[1.08] font-medium tracking-[-0.04em] text-fg-1">
              {frontmatter.title}
            </h1>
            {frontmatter.description !== undefined && (
              <p className="m-0 text-[17px] leading-relaxed text-fg-2">{frontmatter.description}</p>
            )}
            <PageActions markdownUrl={`${url}.md`} sourceUrl={`${site.githubContent}/docs/${path}`} />
          </header>
          <Body components={mdxComponents} />
        </article>
      </main>
    </DocsLayout>
  )
})
