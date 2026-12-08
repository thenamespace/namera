import { Callout as FumadocsCallout } from "fumadocs-ui/components/callout"
import { Tab, Tabs } from "fumadocs-ui/components/tabs"
import defaultMdxComponents from "fumadocs-ui/mdx"
import type { MDXComponents } from "mdx/types"
import type { ReactNode } from "react"
import { Mermaid } from "../mdx/mermaid.tsx"

const TONES = { note: "info", warn: "warn", danger: "error" } as const

/** The docs' `<Callout tone="note|warn|danger">`, drawn by Fumadocs. */
function Callout(
  { tone = "note", title, children }: {
    readonly tone?: keyof typeof TONES
    readonly title?: ReactNode
    readonly children?: ReactNode
  }
) {
  return <FumadocsCallout type={TONES[tone]} title={title}>{children}</FumadocsCallout>
}

/** Docs pages render with Fumadocs' components (code blocks, tabs, cards, headings), plus callouts and Mermaid. */
export const docsMdxComponents: MDXComponents = { ...defaultMdxComponents, Callout, Mermaid, Tab, Tabs }
