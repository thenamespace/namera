import { AgentAvatar } from "@namera-ai/ui/components/ui/avatar"
import { Badge } from "@namera-ai/ui/components/ui/badge"
import { Meter, MeterIndicator, MeterLabel, MeterTrack } from "@namera-ai/ui/components/ui/meter"
import { Spinner } from "@namera-ai/ui/components/ui/spinner"
import { useReducedMotion } from "@namera-ai/ui/hooks/use-reduced-motion"
import { Icon } from "@namera-ai/ui/icons/icon"
import { CheckIcon, CloseIcon, TransferIcon } from "@namera-ai/ui/icons/set"
import { cn } from "@namera-ai/ui/lib/cn"
import { NumberTicker } from "@namera-ai/ui/motion/number-ticker"
import { TextMorph } from "@namera-ai/ui/motion/text-morph"
import { useEffect, useState } from "react"

type Verdict = "pending" | "checking" | "allow" | "deny"

const POLICIES = [
  { name: "erc20Transfer", rule: "to merchant only" },
  { name: "spend", rule: "500 USDC / day" },
  { name: "rateLimit", rule: "20 / hour" }
] as const

const LIMIT = 500

// Two operations: the first passes every policy, the second would push the day past its spend limit.
const OPERATIONS = [
  { amount: 120, to: "0x1b9e…44a0", before: 340, blockedAt: null },
  { amount: 80, to: "0x1b9e…44a0", before: 460, blockedAt: 1 }
] as const

interface Frame {
  readonly op: 0 | 1
  /** Policies decided so far; the next one is being checked. */
  readonly decided: number
  readonly done: boolean
}

// Each frame lasts this long (ms); the last frame of an operation holds so the verdict can be read.
const timeline: ReadonlyArray<readonly [Frame, number]> = [
  [{ op: 0, decided: 0, done: false }, 700],
  [{ op: 0, decided: 1, done: false }, 520],
  [{ op: 0, decided: 2, done: false }, 520],
  [{ op: 0, decided: 3, done: true }, 2600],
  [{ op: 1, decided: 0, done: false }, 700],
  [{ op: 1, decided: 1, done: false }, 520],
  [{ op: 1, decided: 2, done: true }, 3000]
]

function useTimeline(reduce: boolean) {
  const [index, setIndex] = useState(reduce ? 3 : 0)
  useEffect(() => {
    if (reduce) return
    const id = setTimeout(() => setIndex((i) => (i + 1) % timeline.length), timeline[index]![1])
    return () => clearTimeout(id)
  }, [index, reduce])
  return timeline[index]![0]
}

const verdictOf = (frame: Frame, i: number): Verdict => {
  const blockedAt = OPERATIONS[frame.op].blockedAt
  if (blockedAt !== null && i > blockedAt) return "pending"
  if (i < frame.decided) return blockedAt === i ? "deny" : "allow"
  return i === frame.decided && !frame.done ? "checking" : "pending"
}

function VerdictMark({ verdict }: { readonly verdict: Verdict }) {
  if (verdict === "checking") return <Spinner size={12} delay={0} label="Checking" className="text-fg-2" />
  if (verdict === "allow") return <Icon icon={CheckIcon} size={14} className="text-allow" label="Passed" />
  if (verdict === "deny") return <Icon icon={CloseIcon} size={14} className="text-deny" label="Failed" />
  return <span aria-hidden="true" className="size-1.5 rounded-full bg-fg-4" />
}

/** A live agent card: an operation, the policies it's checked against one by one, and the day's spend. */
export function AgentCard() {
  const reduce = useReducedMotion()
  const frame = useTimeline(reduce)
  const op = OPERATIONS[frame.op]
  const blocked = frame.done && op.blockedAt !== null
  const allowed = frame.done && op.blockedAt === null
  const spent = allowed ? op.before + op.amount : op.before
  const status = blocked ? "Blocked" : allowed ? "Allowed" : "Checking policies"

  return (
    <div className="w-[min(440px,100%)] overflow-hidden rounded-[22px] bg-ink-0 shadow-[0_0_0_1px_var(--line-2),0_24px_48px_-16px_rgb(0_0_0/0.8)]">
      <header className="flex items-center gap-3 px-5 pt-5 pb-4">
        <AgentAvatar name="trading-agent" status="active" live size={40} />
        <div className="grid min-w-0 flex-1 gap-0.5">
          <span className="truncate font-sans text-[15px] font-medium tracking-[-0.01em] text-fg-1">trading-agent</span>
          <span className="truncate font-mono text-[11.5px] text-fg-3">0x7a3f…c91e · Base</span>
        </div>
        <Badge tone="active" dot pulse>Live</Badge>
      </header>

      <section
        aria-label="Operation"
        className="mx-2 rounded-2xl bg-ink-1 px-3.5 py-3.5 shadow-[inset_0_0_0_1px_var(--line-1)]"
      >
        <div className="flex items-baseline justify-between gap-3">
          <span className="flex items-center gap-2 font-sans text-[13px] text-fg-2">
            <Icon icon={TransferIcon} size={15} className="text-fg-3" />
            Transfer
          </span>
          <span className="font-sans text-[22px] font-medium tracking-[-0.03em] text-fg-1 tabular-nums">
            <NumberTicker value={op.amount} decimals={2} />
            <span className="ml-1.5 text-[13px] font-normal tracking-normal text-fg-3">USDC</span>
          </span>
        </div>
        <div className="mt-1 flex items-center justify-between gap-3 font-mono text-[11.5px] text-fg-3">
          <span>to {op.to}</span>
          <output
            className={cn(
              "font-sans text-[12.5px] font-medium transition-colors duration-(--duration-base)",
              blocked ? "text-deny" : allowed ? "text-allow" : "text-fg-2"
            )}
          >
            <TextMorph>{status}</TextMorph>
          </output>
        </div>
      </section>

      <ul aria-label="Policies" className="m-0 grid list-none gap-px px-2 py-2">
        {POLICIES.map((policy, i) => {
          const verdict = verdictOf(frame, i)
          return (
            <li
              key={policy.name}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 transition-colors duration-(--duration-base) ease-glide",
                verdict === "checking" && "bg-ink-2",
                verdict === "deny" && "bg-[#1c0d0f]"
              )}
            >
              <span className="grid size-4 place-items-center">
                <VerdictMark verdict={verdict} />
              </span>
              <span className="flex-1 font-mono text-[12.5px] text-fg-2">
                <span className="text-fg-4">Policy.</span>
                {policy.name}
              </span>
              <span
                className={cn("font-mono text-[11.5px] tabular-nums", verdict === "deny" ? "text-deny" : "text-fg-3")}
              >
                {verdict === "deny" ? `would reach ${op.before + op.amount} / ${LIMIT}` : policy.rule}
              </span>
            </li>
          )
        })}
      </ul>

      <footer className="grid gap-2.5 border-t border-line-1 px-5 pt-4 pb-5">
        <Meter value={spent} max={LIMIT} warnAt={80} denyAt={100}>
          <MeterLabel className="font-mono text-label font-normal text-fg-3 uppercase">Spent today</MeterLabel>
          <span className="col-start-2 justify-self-end font-sans text-[13px] text-fg-1 tabular-nums">
            <NumberTicker value={spent} decimals={2} />
            <span className="text-fg-3">/ {LIMIT} USDC</span>
          </span>
          <MeterTrack size={4} tick={80}>
            <MeterIndicator />
          </MeterTrack>
        </Meter>
        <span className="font-mono text-[11px] text-fg-4">Session expires in 6d 23h · 7 of 20 calls this hour</span>
      </footer>
    </div>
  )
}
