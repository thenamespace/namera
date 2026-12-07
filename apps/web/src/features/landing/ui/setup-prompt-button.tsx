import { Button } from "@namera-ai/ui/components/ui/button"
import { Icon } from "@namera-ai/ui/icons/icon"
import { CheckIcon, CopyIcon } from "@namera-ai/ui/icons/set"
import { lazy, Suspense, useState } from "react"
import { setupPrompt } from "../copy.ts"

// The label morph (~20 KB) loads when the button is first hovered or focused, before it can be clicked.
const TextMorph = lazy(() => import("torph/react").then((module) => ({ default: module.TextMorph })))

/** Copies the setup prompt for an agent. */
export function SetupPromptButton() {
  const [copied, setCopied] = useState(false)
  const [morph, setMorph] = useState(false)
  const label = copied ? "Prompt copied" : "Setup prompt"
  return (
    <Button
      variant="ghost"
      size="lg"
      onPointerEnter={() => setMorph(true)}
      onFocus={() => setMorph(true)}
      onClick={() => {
        void navigator.clipboard.writeText(setupPrompt).then(() => {
          setCopied(true)
          setTimeout(() => setCopied(false), 1600)
        })
      }}
    >
      <Icon icon={copied ? CheckIcon : CopyIcon} size={15} />
      {morph ?
        (
          <Suspense fallback={label}>
            <TextMorph>{label}</TextMorph>
          </Suspense>
        ) :
        label}
    </Button>
  )
}
