import { buttonVariants } from "fumadocs-ui/components/ui/button"
import { useState } from "react"
import { track } from "../../lib/analytics/client.ts"
import type { DocsFeedbackReason } from "../../lib/analytics/events.ts"

const REASONS: ReadonlyArray<readonly [DocsFeedbackReason, string]> = [
  ["missing_information", "Missing information"],
  ["hard_to_follow", "Hard to follow"],
  ["code_failed", "The code didn't work"],
  ["outdated", "Out of date"],
  ["other", "Something else"]
]

const button = buttonVariants({ variant: "secondary", size: "sm" })

/**
 * "Was this page helpful?" at the foot of a docs page: yes or no, then on no what was wrong. No free text, so nothing
 * personal is collected. Remount it per page (`key`) so each page asks afresh.
 */
export function DocsFeedback({ slug }: { readonly slug: string }) {
  const [step, setStep] = useState<"ask" | "reason" | "done">("ask")
  return (
    <section aria-label="Feedback" className="mt-12 flex flex-wrap items-center gap-3 border-t pt-6 text-sm">
      {step === "ask" && (
        <>
          <span className="text-fd-muted-foreground">Was this page helpful?</span>
          <button
            type="button"
            className={button}
            onClick={() => {
              track("docs_feedback_submitted", { slug, is_helpful: true })
              setStep("done")
            }}
          >
            Yes
          </button>
          <button
            type="button"
            className={button}
            onClick={() => {
              track("docs_feedback_submitted", { slug, is_helpful: false })
              setStep("reason")
            }}
          >
            No
          </button>
        </>
      )}
      {step === "reason" && (
        <>
          <span className="text-fd-muted-foreground">What was wrong?</span>
          {REASONS.map(([reason, label]) => (
            <button
              key={reason}
              type="button"
              className={button}
              onClick={() => {
                track("docs_feedback_reason_selected", { slug, reason })
                setStep("done")
              }}
            >
              {label}
            </button>
          ))}
        </>
      )}
      {step === "done" && <output className="text-fd-muted-foreground">Thanks for the feedback.</output>}
    </section>
  )
}
