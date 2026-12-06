import { Icon } from "@namera-ai/ui/icons/icon"
import { CheckIcon, CloseIcon } from "@namera-ai/ui/icons/set"
import { cn } from "@namera-ai/ui/lib/cn"

/** A dry run of two calls against a grant, the way `Grant.check` reports it. */
export function DryRun() {
  const rows = [
    { ok: true, call: "USDC.transfer(merchant, 25)", note: "all policies pass" },
    { ok: false, call: "USDC.transfer(merchant, 900)", note: "SpendLimitExceeded: 175 USDC left today" }
  ] as const
  return (
    <div className="grid gap-3 p-6 font-mono text-[12.5px]">
      <span className="text-fg-3">
        <span className="text-[#a99dff]">await</span> Grant.check(client, {"{ grant, calls }"})
      </span>
      {rows.map((row, index) => (
        <div
          key={row.call}
          className="flex items-start gap-3 rounded-xl bg-[#0e0f11] px-3.5 py-3 shadow-[inset_0_0_0_1px_var(--line-1)] animate-[rise_0.6s_var(--ease-glide)_both]"
          style={{ animationDelay: `${200 + index * 220}ms` }}
        >
          <span
            className={cn(
              "mt-px grid size-5 shrink-0 place-items-center rounded-full",
              row.ok ? "bg-[#0c2219] text-allow" : "bg-[#2a1214] text-deny"
            )}
          >
            <Icon icon={row.ok ? CheckIcon : CloseIcon} size={12} />
          </span>
          <span className="grid gap-1">
            <span className="text-fg-1">{row.call}</span>
            <span className={row.ok ? "text-fg-3" : "text-deny"}>{row.note}</span>
          </span>
        </div>
      ))}
      <span className="text-fg-4">{"// nothing was signed or sent"}</span>
    </div>
  )
}

const events = [
  { tone: "active", label: "Session enabled on Base", time: "09:41:02" },
  { tone: "allow", label: "Paid merchant 25.00 USDC", time: "09:41:07" },
  { tone: "warn", label: "80% of today's limit used", time: "14:02:55" },
  { tone: "deny", label: "Revoked on every chain", time: "14:03:10" }
] as const

const dot = { active: "bg-active", allow: "bg-allow", warn: "bg-warn", deny: "bg-deny" } as const
const text = { active: "text-fg-1", allow: "text-fg-1", warn: "text-warn", deny: "text-deny" } as const

/** A grant's status over a day, as `Grant.watchStatus` streams it. */
export function StatusFeed() {
  return (
    <ol className="m-0 grid list-none gap-0 p-6">
      {events.map((event, index) => (
        <li key={event.label} className="grid grid-cols-[16px_minmax(0,1fr)_auto] items-start gap-3">
          <span className="grid justify-items-center">
            <span
              className={cn(
                "mt-1.5 size-2 rounded-full",
                dot[event.tone],
                index === events.length - 1 && "animate-pulse"
              )}
            />
            {index < events.length - 1 && <span className="h-9 w-px bg-line-2" />}
          </span>
          <span className={cn("text-[14px]", text[event.tone])}>{event.label}</span>
          <span className="font-mono text-[12px] text-fg-4 tabular-nums">{event.time}</span>
        </li>
      ))}
    </ol>
  )
}
