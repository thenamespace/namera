import { DocsBody } from "fumadocs-ui/layouts/spacious/page"
import type { MDXComponents } from "mdx/types"
import type { ReactNode } from "react"
import { docsMdxComponents } from "../docs/docs-mdx.tsx"

export interface ProseBodyProps {
  readonly Body: (props: { readonly components: MDXComponents }) => ReactNode | Promise<ReactNode>
}

/** Long-form MDX (a post, a case study) set like the docs: Fumadocs typography and components. */
export default function ProseBody({ Body }: ProseBodyProps) {
  return (
    <DocsBody>
      <Body components={docsMdxComponents} />
    </DocsBody>
  )
}
