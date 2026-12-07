import { Mark } from "@namera-ai/ui/components/brand/mark"
import { Icon } from "@namera-ai/ui/icons/icon"
import { CheckIcon, CloseIcon } from "@namera-ai/ui/icons/set"
import { cn } from "@namera-ai/ui/lib/cn"
import type { ReactNode } from "react"
import { ArtBg, Headline } from "./art.tsx"

/* The 1080 × 1080 rule carousel: one rule per slide, the wrong way on the left and the right way on the right. */

interface Side {
  readonly label: string
  readonly code: string
  readonly facts: ReadonlyArray<string>
}

export interface SlideRule {
  readonly title: ReactNode
  readonly sub: string
  readonly bad: Side
  readonly good: Side
}

export const RULES: ReadonlyArray<SlideRule> = [
  {
    title: (
      <>
        Give agents a <em>session</em> key.
      </>
    ),
    sub: "Not the key that owns the account.",
    bad: {
      label: "Raw private key",
      code: "0x4c08…f2a1",
      facts: ["Any call, any amount", "Never expires", "Leak = drained"]
    },
    good: {
      label: "Session key",
      code: "nmr1_q8Zk…7Lw",
      facts: ["USDC ≤ 50 / day", "Expires in 7 days", "Revoke on every chain"]
    }
  },
  {
    title: (
      <>
        Cap the <em>spend</em>, not the trust.
      </>
    ),
    sub: "Approvals live forever. Limits reset.",
    bad: {
      label: "Infinite approval",
      code: "approve(router, 2²⁵⁶−1)",
      facts: ["Whole balance at risk", "Forgotten for years"]
    },
    good: { label: "Policy.spend", code: "200 USDC / day", facts: ["Resets each period", "Shared by usageKey"] }
  }
]

/** Slides in the whole carousel, for the counter. */
export const RULE_COUNT = 5

function RuleCard({ side, tone }: { readonly side: Side; readonly tone: "deny" | "allow" }) {
  return (
    <div
      className={cn(
        "grid h-[470px] grid-rows-[1fr_auto] overflow-hidden rounded-[28px] bg-ink-1",
        tone === "allow"
          ? "shadow-[inset_0_0_0_1px_rgb(61_220_151/0.28),inset_0_1px_0_rgb(255_255_255/0.07)]"
          : "shadow-[inset_0_0_0_1px_var(--line-2),inset_0_1px_0_rgb(255_255_255/0.07)]"
      )}
    >
      <div className={cn("grid content-start gap-7 px-[34px] py-9", tone === "deny" && "opacity-80")}>
        <code className="justify-self-start rounded-[10px] bg-ink-3 px-3.5 py-2.5 font-mono text-[22px] leading-none text-fg-1 shadow-[inset_0_0_0_1px_var(--line-1)]">
          {side.code}
        </code>
        <ul className="m-0 grid list-none gap-4 p-0 font-sans text-[25px] leading-[1.2] tracking-[-0.01em] text-fg-2">
          {side.facts.map((fact) => (
            <li key={fact} className="flex items-center gap-3.5">
              <i className={cn("size-2 shrink-0 rounded-full", tone === "allow" ? "bg-allow" : "bg-deny")} />
              {fact}
            </li>
          ))}
        </ul>
      </div>
      <p className="m-0 flex items-center gap-4 border-t border-line-1 px-[34px] py-[26px] font-sans text-[28px] leading-none font-medium tracking-[-0.015em] text-fg-1">
        <span
          className={cn(
            "grid size-10 place-items-center rounded-full",
            tone === "allow"
              ? "bg-allow/10 text-allow shadow-[inset_0_0_0_1px_rgb(61_220_151/0.3)]"
              : "bg-deny/10 text-deny shadow-[inset_0_0_0_1px_rgb(255_97_102/0.3)]"
          )}
        >
          <Icon icon={tone === "allow" ? CheckIcon : CloseIcon} size={22} strokeWidth={2.5} />
        </span>
        {side.label}
      </p>
    </div>
  )
}

export function RuleSlide({ rule, n }: { readonly rule: SlideRule; readonly n: number }) {
  return (
    <ArtBg pool="50% 0%">
      <div className="absolute inset-x-[88px] top-[88px] flex items-start justify-between gap-10">
        <Headline size={84} className="max-w-[720px]">{rule.title}</Headline>
        <span className="mt-[18px] shrink-0 font-mono text-[22px] leading-none text-fg-3 tabular-nums">
          {n} / {RULE_COUNT}
        </span>
      </div>
      <p className="absolute top-[290px] left-[88px] m-0 font-sans text-[30px] leading-[1.3] tracking-[-0.015em] text-fg-2">
        {rule.sub}
      </p>
      <div className="absolute inset-x-[88px] top-[388px] grid grid-cols-2 gap-6">
        <RuleCard side={rule.bad} tone="deny" />
        <RuleCard side={rule.good} tone="allow" />
      </div>
      <Mark size={30} className="absolute bottom-[76px] left-[88px] text-fg-4" />
      <span className="absolute right-[88px] bottom-20 font-mono text-[22px] leading-none text-fg-4">@namera_ai</span>
    </ArtBg>
  )
}
