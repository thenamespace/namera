import { Button } from "@namera-ai/ui/components/ui/button"
import { Icon } from "@namera-ai/ui/icons/icon"
import { CheckIcon, CopyIcon, EditIcon, ExternalLinkIcon } from "@namera-ai/ui/icons/set"
import { useState } from "react"
import { absoluteUrl } from "../../lib/site.ts"
import { ButtonLink } from "../content/button-link.tsx"

/**
 * Copy the page as Markdown (its `.md` twin), open it in Claude or ChatGPT with the page as context, or edit it on
 * GitHub. Agent builders read docs through their agents; this makes that one click.
 */
export function PageActions({ markdownUrl, sourceUrl }: { readonly markdownUrl: string; readonly sourceUrl: string }) {
  const [copied, setCopied] = useState(false)
  const prompt = encodeURIComponent(`Read ${absoluteUrl(markdownUrl)} and help me with it.`)
  const copy = async () => {
    const text = await fetch(markdownUrl).then((response) => response.text())
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
  return (
    <div className="flex flex-wrap gap-1.5">
      <Button variant="secondary" size="sm" onClick={copy}>
        <Icon icon={copied ? CheckIcon : CopyIcon} size={14} />
        {copied ? "Copied" : "Copy as Markdown"}
      </Button>
      <ButtonLink variant="ghost" href={`https://claude.ai/new?q=${prompt}`}>
        Open in Claude
        <Icon icon={ExternalLinkIcon} size={13} />
      </ButtonLink>
      <ButtonLink variant="ghost" href={`https://chatgpt.com/?q=${prompt}`}>
        Open in ChatGPT
        <Icon icon={ExternalLinkIcon} size={13} />
      </ButtonLink>
      <ButtonLink variant="ghost" href={sourceUrl}>
        <Icon icon={EditIcon} size={14} />
        Edit
      </ButtonLink>
    </div>
  )
}
