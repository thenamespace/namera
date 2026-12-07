import { Icon } from "@namera-ai/ui/icons/icon"
import { AgentIcon, CheckIcon, CopyIcon } from "@namera-ai/ui/icons/set"
import { buttonVariants } from "fumadocs-ui/components/ui/button"
import { useState } from "react"
import { absoluteUrl, site } from "../../lib/site.ts"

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

const button = buttonVariants({
  variant: "secondary",
  size: "sm",
  className: "gap-2 [&_svg]:size-3.5 [&_svg]:text-fd-muted-foreground"
})

/**
 * Two ways to take a page into an agent: copy a prompt written for the page (what to build, with the page's Markdown
 * as the source), or copy the page itself as Markdown.
 */
export function PageActions({ description, markdownUrl, prompt, title }: PageActionsProps) {
  const [promptCopied, flashPrompt] = useCopied()
  const [markdownCopied, flashMarkdown] = useCopied()
  // Prompts name the production docs; on another deployment (a preview) they point at that deployment instead.
  const text = prompt?.replaceAll("https://namera.ai", site.url) ??
    `Read ${absoluteUrl(markdownUrl)} (Namera docs: ${title}). ${
      description ?? ""
    } Apply it to this project and show me the changes.`.replace(/\s+/g, " ")
  return (
    <div className="flex flex-row flex-wrap items-center gap-2 border-b pb-6">
      <button
        type="button"
        className={button}
        onClick={() => void navigator.clipboard.writeText(text).then(flashPrompt)}
      >
        <Icon icon={promptCopied ? CheckIcon : AgentIcon} />
        {promptCopied ? "Prompt copied" : "Copy prompt for your agent"}
      </button>
      <button
        type="button"
        className={button}
        onClick={() =>
          void fetch(markdownUrl)
            .then((response) => response.text())
            .then((markdown) => navigator.clipboard.writeText(markdown))
            .then(flashMarkdown)}
      >
        <Icon icon={markdownCopied ? CheckIcon : CopyIcon} />
        {markdownCopied ? "Copied" : "Copy Markdown"}
      </button>
    </div>
  )
}
