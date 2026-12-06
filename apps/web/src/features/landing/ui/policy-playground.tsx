import { Slider } from "@namera-ai/ui/components/ui/slider"
import { Switch } from "@namera-ai/ui/components/ui/switch"
import { Icon } from "@namera-ai/ui/icons/icon"
import { CheckIcon, CloseIcon } from "@namera-ai/ui/icons/set"
import { cn } from "@namera-ai/ui/lib/cn"
import { useId, useState } from "react"
import { Window } from "./window.tsx"

interface Attempt {
  readonly label: string
  readonly to: string
  readonly amount: number
  /** An unlimited approval: no rule allows it, so it's always refused. */
  readonly approval?: boolean
}

const attempts: ReadonlyArray<Attempt> = [
  { label: "Pay", to: "shop.eth", amount: 25 },
  { label: "Pay", to: "shop.eth", amount: 120 },
  { label: "Pay", to: "stranger.eth", amount: 40 },
  { label: "Pay", to: "shop.eth", amount: 90 },
  { label: "Approve unlimited spending for", to: "drainer.eth", amount: 0, approval: true }
]

interface Verdict {
  readonly ok: boolean
  readonly reason: string
}

/** Runs the attempts in order against the rules, the way the account would. */
function check(limit: number, onlyShop: boolean): ReadonlyArray<Verdict & { readonly spent: number }> {
  let spent = 0
  return attempts.map((attempt) => {
    if (attempt.approval === true) return { ok: false, reason: "No rule allows approvals", spent }
    if (onlyShop && attempt.to !== "shop.eth") return { ok: false, reason: "Not an allowed payee", spent }
    if (spent + attempt.amount > limit) return { ok: false, reason: `Over the ${limit} USDC daily limit`, spent }
    spent += attempt.amount
    return { ok: true, reason: "Allowed", spent }
  })
}

/** Change a rule, watch the same five attempts pass or fail. */
export function PolicyPlayground() {
  const id = useId()
  const [limit, setLimit] = useState(200)
  const [onlyShop, setOnlyShop] = useState(true)
  const verdicts = check(limit, onlyShop)
  const spent = verdicts.at(-1)?.spent ?? 0
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <Window title="Rules">
        <div className="grid gap-7 p-6">
          <div className="grid gap-4">
            <div className="flex items-baseline justify-between">
              <span className="text-[14px] text-fg-2">Daily spending limit</span>
              <span className="font-display text-[34px] leading-none text-fg-1 tabular-nums">
                {limit}
                <small className="ms-1.5 font-sans text-[13px] text-fg-3">USDC</small>
              </span>
            </div>
            <Slider
              thumbLabels={["Daily spending limit"]}
              value={limit}
              onValueChange={(value) => typeof value === "number" && setLimit(value)}
              min={50}
              max={400}
              step={10}
            />
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="grid gap-0.5">
              <span id={`${id}-only-shop`} className="text-[14px] text-fg-1">Only pay shop.eth</span>
              <span id={`${id}-only-shop-hint`} className="text-[13px] text-fg-3">
                Every other recipient is refused
              </span>
            </span>
            <Switch
              checked={onlyShop}
              onCheckedChange={setOnlyShop}
              aria-labelledby={`${id}-only-shop`}
              aria-describedby={`${id}-only-shop-hint`}
            />
          </div>
          <div className="grid gap-2 border-t border-line-1 pt-5">
            <div className="flex justify-between text-[13px]">
              <span className="text-fg-3">Spent today</span>
              <span className="text-fg-1 tabular-nums">{spent} / {limit} USDC</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-ink-3">
              <div
                className="h-full rounded-full bg-fg-1 transition-[width] duration-(--duration-base) ease-glide"
                style={{ width: `${Math.min(100, (spent / limit) * 100)}%` }}
              />
            </div>
          </div>
        </div>
      </Window>
      <Window title="What the agent tries">
        <ul aria-live="polite" className="m-0 grid list-none gap-px p-2">
          {attempts.map((attempt, index) => {
            const verdict = verdicts[index]!
            return (
              <li key={`${attempt.to}${attempt.amount}`} className="flex items-center gap-3 rounded-xl px-3 py-3">
                <span
                  className={cn(
                    "grid size-7 shrink-0 place-items-center rounded-full transition-colors duration-(--duration-base)",
                    verdict.ok ? "bg-[#0c2219] text-allow" : "bg-[#2a1214] text-deny"
                  )}
                >
                  <Icon
                    icon={verdict.ok ? CheckIcon : CloseIcon}
                    size={14}
                    label={verdict.ok ? "Allowed" : "Refused"}
                  />
                </span>
                <span className="grid min-w-0 gap-0.5">
                  <span className="truncate text-[14px] text-fg-1">
                    {attempt.label} <span className="font-mono text-[13px]">{attempt.to}</span>
                  </span>
                  <span className={cn("text-[12.5px]", verdict.ok ? "text-fg-3" : "text-deny")}>{verdict.reason}</span>
                </span>
                {attempt.amount > 0 && (
                  <span className="ms-auto shrink-0 font-mono text-[13px] text-fg-2 tabular-nums">
                    {attempt.amount}.00 USDC
                  </span>
                )}
              </li>
            )
          })}
        </ul>
      </Window>
    </div>
  )
}
