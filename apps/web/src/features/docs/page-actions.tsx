import { Button } from "@namera-ai/ui/components/ui/button"
import { Icon } from "@namera-ai/ui/icons/icon"
import { AgentIcon, CheckIcon, CopyIcon } from "@namera-ai/ui/icons/set"
import { useState } from "react"
import { absoluteUrl } from "../../lib/site.ts"

/** Shows a check on a copy button for a moment after it copies. */
function useCopied() {
  const [copied, setCopied] = useState(false)
  const flash = () => {
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
  return [copied, flash] as const
}

interface PageActionsProps {
  /** The page's `.md` twin, relative to the site. */
  readonly markdownUrl: string
  readonly title: string
  readonly description: string | undefined
  /** The page's own agent prompt, from its frontmatter. */
  readonly prompt: string | undefined
}

/**
 * Two ways to take a page into an agent: copy a prompt written for the page (what to build, with the page's Markdown
 * as the source), or copy the page itself as Markdown.
 */
export function PageActions({ description, markdownUrl, prompt, title }: PageActionsProps) {
  const [promptCopied, flashPrompt] = useCopied()
  const [markdownCopied, flashMarkdown] = useCopied()
  const source = absoluteUrl(markdownUrl)
  const text = prompt ??
    `Read ${source} (Namera docs: ${title}). ${description ?? ""} Apply it to this project and show me the changes.`
      .replace(
        /\s+/g,
        " "
      )
  return (
    <div className="flex flex-wrap gap-1.5">
      <Button
        variant="secondary"
        size="sm"
        onClick={() => void navigator.clipboard.writeText(text).then(flashPrompt)}
      >
        <Icon icon={promptCopied ? CheckIcon : AgentIcon} size={14} />
        {promptCopied ? "Prompt copied" : "Copy prompt for your agent"}
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() =>
          void fetch(markdownUrl)
            .then((response) => response.text())
            .then((markdown) => navigator.clipboard.writeText(markdown))
            .then(flashMarkdown)}
      >
        <Icon icon={markdownCopied ? CheckIcon : CopyIcon} size={14} />
        {markdownCopied ? "Copied" : "Copy as Markdown"}
      </Button>
    </div>
  )
}
