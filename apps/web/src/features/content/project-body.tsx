import { DocsBody } from "fumadocs-ui/layouts/spacious/page"
import type { MDXComponents } from "mdx/types"
import type { ReactNode } from "react"
import { docsMdxComponents } from "../docs/docs-mdx.tsx"

export interface ProjectBodyProps {
  readonly Body: (props: { readonly components: MDXComponents }) => ReactNode | Promise<ReactNode>
}

/** A case study's MDX, set like the docs: Fumadocs typography and components (code, callouts, tabs, cards, diagrams). */
export default function ProjectBody({ Body }: ProjectBodyProps) {
  return (
    <DocsBody>
      <Body components={docsMdxComponents} />
    </DocsBody>
  )
}
