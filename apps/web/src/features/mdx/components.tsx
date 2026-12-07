import { CopyButton } from "@namera-ai/ui/code/copy-button"
import { cn } from "@namera-ai/ui/lib/cn"
import { Link } from "@tanstack/react-router"
import type { MDXComponents } from "mdx/types"
import { type ComponentProps, isValidElement, type ReactNode } from "react"
import { Callout } from "./callout.tsx"
import { Card, Cards } from "./cards.tsx"
import { Mermaid } from "./mermaid.tsx"
import { Tab, Tabs } from "./tabs.tsx"

/** A heading with its anchor; the `#` shows on hover so the section can be linked. */
function heading(Tag: "h2" | "h3" | "h4", className: string) {
  return function Heading({ id, children, ...props }: ComponentProps<"h2">) {
    return (
      <Tag id={id} className={cn("group scroll-mt-24", className)} {...props}>
        {children}
        {id !== undefined && (
          <a
            href={`#${id}`}
            aria-label="Link to this section"
            className="ml-2 text-fg-4 opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
          >
            #
          </a>
        )}
      </Tag>
    )
  }
}

/** Internal links route client-side; external ones open normally. */
function Anchor({ href = "", children }: ComponentProps<"a">) {
  const className = "text-fg-1 underline decoration-line-3 underline-offset-4 hover:decoration-fg-1"
  if (href.startsWith("/")) return <Link to={href} className={className}>{children}</Link>
  return <a href={href} className={className}>{children}</a>
}

/** The text of rendered code, for the copy button: shiki's spans, joined back into the source. */
function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(textOf).join("")
  if (isValidElement<{ children?: ReactNode; className?: string }>(node)) {
    return textOf(node.props.children)
  }
  return ""
}

/** Shiki's highlighted `<pre>` (built at compile time in the Namera theme) in the kit's code frame, with copy. */
function Pre(
  { className, title, children, ...props }: ComponentProps<"pre"> & { readonly title?: string | undefined }
) {
  return (
    <figure className="group/code relative my-6 overflow-hidden rounded-2xl bg-ink-1 shadow-[inset_0_0_0_1px_var(--line-1)]">
      {title !== undefined && (
        <figcaption className="border-b border-line-1 px-4 py-2.5 font-mono text-[12px] text-fg-3">{title}</figcaption>
      )}
      <CopyButton
        value={textOf(children)}
        className="absolute top-2 right-2 opacity-0 transition-opacity group-hover/code:opacity-100 focus-visible:opacity-100"
      />
      <pre className={cn("m-0 overflow-x-auto p-4 font-mono text-[13px] leading-[1.7]", className)} {...props}>
        {children}
      </pre>
    </figure>
  )
}

function Table(props: ComponentProps<"table">) {
  return (
    <div className="my-6 overflow-x-auto rounded-2xl shadow-[inset_0_0_0_1px_var(--line-1)]">
      <table
        className="w-full border-collapse text-sm [&_td]:border-t [&_td]:border-line-1 [&_td]:px-4 [&_td]:py-2.5 [&_th]:px-4 [&_th]:py-2.5 [&_th]:text-left [&_th]:font-mono [&_th]:text-label [&_th]:font-normal [&_th]:text-fg-3 [&_th]:uppercase"
        {...props}
      />
    </div>
  )
}

export const mdxComponents = {
  h2: heading("h2", "mt-14 mb-4 font-sans text-[26px] font-medium tracking-[-0.03em] text-fg-1"),
  h3: heading("h3", "mt-10 mb-3 font-sans text-[19px] font-medium tracking-[-0.02em] text-fg-1"),
  h4: heading("h4", "mt-8 mb-2 font-sans text-base font-medium text-fg-1"),
  p: (props: ComponentProps<"p">) => <p className="my-4 leading-[1.75] text-fg-2" {...props} />,
  a: Anchor,
  ul: (props: ComponentProps<"ul">) => <ul className="my-4 grid list-disc gap-2 pl-5 marker:text-fg-4" {...props} />,
  ol: (props: ComponentProps<"ol">) => <ol className="my-4 grid list-decimal gap-2 pl-5 marker:text-fg-4" {...props} />,
  li: (props: ComponentProps<"li">) => <li className="pl-1 leading-[1.7] text-fg-2" {...props} />,
  strong: (props: ComponentProps<"strong">) => <strong className="font-medium text-fg-1" {...props} />,
  blockquote: (props: ComponentProps<"blockquote">) => (
    <blockquote className="my-6 border-l-2 border-line-3 pl-4 text-fg-2" {...props} />
  ),
  hr: () => <hr className="my-12 border-line-1" />,
  pre: Pre,
  // Inline code only: fenced code is a `pre > code`, which keeps the highlighter's own styles.
  code: ({ className, ...props }: ComponentProps<"code">) => (
    <code
      className={cn(
        "not-[pre_&]:rounded-md not-[pre_&]:bg-ink-3 not-[pre_&]:px-1.5 not-[pre_&]:py-0.5 not-[pre_&]:font-mono not-[pre_&]:text-[0.875em] not-[pre_&]:text-fg-1",
        className
      )}
      {...props}
    />
  ),
  table: Table,
  Callout,
  Card,
  Cards,
  Mermaid,
  Tab,
  Tabs
} satisfies MDXComponents
