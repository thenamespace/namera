import { Preview } from "../docs/preview.tsx"
import { CopyToken } from "./copy-token.tsx"

// What @namera-ai/ui/lib/motion exports for motion/react, matching theme.css.
const jsTokens = [
  ["ease.glide, swift, press, exit", "The cubic curves as arrays"],
  ["duration.instant … enter", "The durations in seconds"],
  ["springs.press", "Release after a press, bounce 0.35"],
  ["springs.settle", "Things that arrive, bounce 0.15"],
  ["springs.layout", "Layout changes, no bounce"]
] as const

const never = [
  ["Keyboard actions", "⌘K, Esc and shortcuts land instantly."],
  ["Table numbers", "Values change in place. Only live counters morph."],
  ["Destructive outcomes", "A revoke gets a clear state, never a celebration."],
  ["Repeated actions", "The sweep marks a first, once."],
  ["Layout", "Transform, opacity and filter only."],
  ["Reduced motion", "Every duration token drops to 0ms."]
] as const

/** The motion page's closing reference: the JavaScript tokens, and what never moves. */
export function MotionRules() {
  return (
    <>
      <Preview
        label="In JavaScript"
        className="grid items-stretch gap-0 overflow-hidden rounded-[20px] shadow-hairline"
      >
        {jsTokens.map(([name, use]) => (
          <div
            key={name}
            className="grid gap-1 px-4 py-3 not-first:border-t not-first:border-line-1 sm:grid-cols-[260px_1fr] sm:items-center"
          >
            <CopyToken label={name} value={name.split(/[ ,]/)[0] ?? name} className="justify-self-start text-fg-1" />
            <span className="text-[13px] text-fg-3">{use}</span>
          </div>
        ))}
      </Preview>

      <Preview
        label="Never animates"
        className="grid items-stretch gap-px overflow-hidden rounded-[20px] bg-line-1 shadow-hairline sm:grid-cols-2"
      >
        {never.map(([what, why]) => (
          <div key={what} className="grid gap-1 bg-ink-0 px-5 py-4">
            <span className="font-sans text-sm font-medium text-fg-1">{what}</span>
            <span className="text-[13px] text-fg-3">{why}</span>
          </div>
        ))}
      </Preview>
    </>
  )
}
