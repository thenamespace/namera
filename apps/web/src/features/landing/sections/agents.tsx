import { CopyButton } from "@namera-ai/ui/code/copy-button"
import { absoluteUrl } from "../../../lib/site.ts"
import { Section, SectionHeader } from "../primitives.tsx"

const prompt = `Read ${absoluteUrl("/llms.txt")} and add a Namera session to my agent.`

const items = [
  ["llms.txt", "Every docs page in one file your agent can read.", "/llms.txt"],
  ["Markdown twins", "Any docs URL with .md, or Accept: text/markdown.", "/docs/quickstart.md"],
  ["Toolkit", "Adapters for the AI SDK, MCP, OpenAI Agents and LangChain. Coming soon.", undefined]
] as const

export function Agents() {
  return (
    <Section className="grid gap-12 lg:grid-cols-2 lg:items-center">
      <SectionHeader
        eyebrow="Built for agents"
        title="Your agent can read the docs too."
        lede="Point it at the docs and it can write the session it needs. Then you review and sign."
      />
      <div className="grid gap-3">
        <div className="flex items-start gap-3 rounded-2xl bg-ink-1 p-4 shadow-[inset_0_0_0_1px_var(--line-2)]">
          <code className="flex-1 font-mono text-[13px] leading-relaxed text-fg-1">{prompt}</code>
          <CopyButton value={prompt} label="Copy prompt" />
        </div>
        <ul className="m-0 grid list-none gap-px p-0">
          {items.map(([title, body, href]) => (
            <li key={title} className="flex items-baseline justify-between gap-6 border-t border-line-1 py-3.5">
              {href === undefined ?
                <span className="text-fg-1">{title}</span> :
                (
                  <a
                    href={href}
                    className="text-fg-1 underline decoration-line-3 underline-offset-4 hover:decoration-fg-1"
                  >
                    {title}
                  </a>
                )}
              <span className="text-right text-sm text-fg-3">{body}</span>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}
