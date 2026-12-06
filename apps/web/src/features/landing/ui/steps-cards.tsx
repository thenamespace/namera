import { useReducedMotion } from "@namera-ai/ui/hooks/use-reduced-motion"
import { Icon } from "@namera-ai/ui/icons/icon"
import {
  CheckIcon,
  CloseIcon,
  ExpiryIcon,
  PasskeyIcon,
  RateLimitIcon,
  SpendIcon,
  TransferIcon
} from "@namera-ai/ui/icons/set"
import { cn } from "@namera-ai/ui/lib/cn"
import { useEffect, useState } from "react"
import { Window } from "./window.tsx"

const rules = [
  { icon: SpendIcon, label: "Spend up to", value: "200 USDC a day" },
  { icon: TransferIcon, label: "Pay only", value: "shop.eth" },
  { icon: RateLimitIcon, label: "At most", value: "20 payments an hour" },
  { icon: ExpiryIcon, label: "Ends in", value: "7 days" }
] as const

/** Step 1: the rules, as a person would read them. */
export function RulesCard() {
  return (
    <Window title="shopping-agent">
      <ul className="m-0 grid list-none gap-1 p-3">
        {rules.map((rule) => (
          <li key={rule.label} className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-ink-2">
            <span className="grid size-7 place-items-center rounded-lg bg-ink-3 text-fg-2">
              <Icon icon={rule.icon} size={15} />
            </span>
            <span className="text-[14px] text-fg-3">{rule.label}</span>
            <span className="ms-auto rounded-md bg-ink-3 px-2 py-1 font-mono text-[12px] text-fg-1">{rule.value}</span>
          </li>
        ))}
      </ul>
    </Window>
  )
}

/** Step 2: one approval with a passkey; it signs itself every few seconds. */
export function ApproveCard() {
  const reduce = useReducedMotion()
  const [signed, setSigned] = useState(false)
  useEffect(() => {
    if (reduce) return
    const id = setInterval(() => setSigned((value) => !value), 2600)
    return () => clearInterval(id)
  }, [reduce])
  return (
    <Window title="Approve">
      <div className="grid gap-4 p-5">
        <div className="grid gap-1">
          <span className="text-[15px] font-medium text-fg-1">Allow shopping-agent?</span>
          <span className="text-[13.5px] leading-relaxed text-fg-3">
            It can pay shop.eth up to 200 USDC a day for 7 days. You can turn it off any time.
          </span>
        </div>
        <div
          aria-hidden="true"
          className={cn(
            "flex h-11 items-center justify-center gap-2 rounded-xl text-[14px] font-medium transition-colors duration-(--duration-slow)",
            signed ? "bg-[#0c2219] text-allow shadow-[inset_0_0_0_1px_#16452f]" : "bg-white text-black"
          )}
        >
          <Icon icon={signed ? CheckIcon : PasskeyIcon} size={16} />
          {signed ? "Approved" : "Approve with passkey"}
        </div>
      </div>
    </Window>
  )
}

const activity = [
  { ok: true, text: "Paid shop.eth", amount: "25.00 USDC" },
  { ok: true, text: "Paid shop.eth", amount: "60.00 USDC" },
  { ok: false, text: "Blocked: over the daily limit", amount: "180.00 USDC" },
  { ok: false, text: "Blocked: not an allowed payee", amount: "40.00 USDC" }
] as const

/** Step 3: what the agent did, coloured by outcome. */
export function ActivityCard() {
  return (
    <Window title="Activity">
      <ul className="m-0 grid list-none gap-px p-2">
        {activity.map((row) => (
          <li key={`${row.text}${row.amount}`} className="flex items-center gap-3 rounded-lg px-3 py-2.5">
            <span
              className={cn(
                "grid size-6 shrink-0 place-items-center rounded-full",
                row.ok ? "bg-[#0c2219] text-allow" : "bg-[#2a1214] text-deny"
              )}
            >
              <Icon icon={row.ok ? CheckIcon : CloseIcon} size={13} />
            </span>
            <span className={cn("truncate text-[13.5px]", row.ok ? "text-fg-1" : "text-deny")}>{row.text}</span>
            <span className="ms-auto shrink-0 font-mono text-[12px] text-fg-3 tabular-nums">{row.amount}</span>
          </li>
        ))}
      </ul>
    </Window>
  )
}
