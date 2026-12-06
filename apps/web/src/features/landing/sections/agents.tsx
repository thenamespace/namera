import { CopyButton } from "@namera-ai/ui/code/copy-button"
import { absoluteUrl } from "../../../lib/site.ts"
import { Section, SectionTitle } from "../primitives.tsx"

const prompt = `Read ${absoluteUrl("/llms.txt")} and give my agent a Namera session with a daily spending limit.`

export function Agents() {
  return (
    <Section className="grid justify-items-center gap-10">
      <SectionTitle
        title="Your agent can set it up"
        lede="The docs are written for people and agents. Paste this into Claude Code, Cursor or Codex, then review and approve."
      />
      <div className="flex w-full max-w-2xl items-start gap-3 rounded-2xl bg-ink-1 p-4 shadow-[inset_0_0_0_1px_var(--line-2)]">
        <span aria-hidden="true" className="mt-0.5 font-mono text-[13px] text-fg-4">&gt;</span>
        <code className="flex-1 font-mono text-[13px] leading-relaxed text-fg-1">{prompt}</code>
        <CopyButton value={prompt} label="Copy prompt" />
      </div>
      <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-[14px]">
        <a href="/llms.txt" className="text-fg-2 underline decoration-line-3 underline-offset-4 hover:text-fg-1">
          llms.txt
        </a>
        <a href="/llms-full.txt" className="text-fg-2 underline decoration-line-3 underline-offset-4 hover:text-fg-1">
          Full docs as text
        </a>
        <a
          href="/docs/quickstart.md"
          className="text-fg-2 underline decoration-line-3 underline-offset-4 hover:text-fg-1"
        >
          Any page as Markdown
        </a>
      </div>
    </Section>
  )
}
