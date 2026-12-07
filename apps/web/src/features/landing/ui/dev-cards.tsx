import { useReducedMotion } from "@namera-ai/ui/hooks/use-reduced-motion"
import { Icon } from "@namera-ai/ui/icons/icon"
import { CheckIcon, CloseIcon } from "@namera-ai/ui/icons/set"
import { cn } from "@namera-ai/ui/lib/cn"
import { type RefObject, useEffect, useRef, useState } from "react"

/* The developer section's two live cards. Each plays a short loop while it is on screen and holds a settled frame
   under reduced motion. Calls, errors and APIs are the SDK's own (`Grant.check`, `Grant.watchStatus`). */

/** Counts up every `ms` while the element is on screen; `settled` is returned instead under reduced motion. */
function useTicker(target: RefObject<HTMLElement | null>, ms: number, settled: number) {
  const reduce = useReducedMotion()
  const [tick, setTick] = useState(settled)
  useEffect(() => {
    const element = target.current
    if (reduce || element === null) return
    let timer: ReturnType<typeof setInterval> | undefined
    const observer = new IntersectionObserver(([entry]) => {
      clearInterval(timer)
      if (entry?.isIntersecting === true) timer = setInterval(() => setTick((n) => n + 1), ms)
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
      clearInterval(timer)
    }
  }, [target, ms, reduce])
  return reduce ? settled : tick
}

/* ---------- Dry run ---------- */

interface Check {
  readonly call: string
  /** The refusal, as the SDK names it; allowed calls have none. */
  readonly error?: string
  readonly note: string
}

const CHECKS: ReadonlyArray<Check> = [
  { call: "usdc.transfer(shop.eth, 25)", note: "All policies pass" },
  { call: "usdc.transfer(shop.eth, 900)", error: "SpendLimitExceeded", note: "175 USDC left today" },
  { call: "uniswap.swap(USDC → ETH, 40)", note: "All policies pass" },
  { call: "usdc.approve(router, max)", error: "CallNotAllowed", note: "No policy allows approve" },
  { call: "usdc.transfer(0x7a3f…91c2, 10)", error: "ArgumentRejected", note: "Recipient isn't allowed" },
  { call: "usdc.transfer(shop.eth, 5)", error: "RateLimited", note: "20 calls an hour, try in 4 min" }
]

const ROW = 62
const VISIBLE = 3

/** `Grant.check`: calls run against the grant one by one, newest on top; each resolves after a beat. */
export function DryRun() {
  const box = useRef<HTMLDivElement>(null)
  // Two ticks per call: it appears checking, then resolves.
  const tick = useTicker(box, 900, VISIBLE * 2 - 1)
  const shown = Math.floor(tick / 2)
  const resolving = tick % 2 === 0
  const rows = Array.from({ length: VISIBLE }, (_, i) => shown - i).filter((n) => n >= 0)
  return (
    <div ref={box} className="grid gap-4 p-6 font-mono text-[12.5px]">
      <span className="text-fg-3">
        await Grant.check(client, {"{"} grant, calls {"}"})
      </span>
      <ol className="relative m-0 list-none p-0" style={{ height: ROW * VISIBLE - 10 }}>
        {rows.map((n, i) => {
          const check = CHECKS[n % CHECKS.length] ?? CHECKS[0]!
          const pending = i === 0 && resolving
          return (
            <li
              key={n}
              className="absolute inset-x-0 top-0 flex h-[52px] items-center gap-3 rounded-xl bg-[#0e0f11] px-3.5 shadow-[inset_0_0_0_1px_var(--line-1)] transition-[translate,opacity] duration-500 ease-(--ease-glide) starting:-translate-y-3 starting:opacity-0"
              style={{ translate: `0 ${i * ROW}px`, opacity: 1 - i * 0.28 }}
            >
              <span
                className={cn(
                  "grid size-5 shrink-0 place-items-center rounded-full",
                  pending && "border border-fg-4 border-t-transparent animate-spin",
                  !pending && check.error === undefined && "bg-[#0c2219] text-allow",
                  !pending && check.error !== undefined && "bg-[#2a1214] text-deny"
                )}
              >
                {!pending && <Icon icon={check.error === undefined ? CheckIcon : CloseIcon} size={12} />}
              </span>
              <span className="grid min-w-0 gap-0.5">
                <span className="truncate text-fg-1">{check.call}</span>
                <span
                  className={cn(
                    "truncate text-[11.5px]",
                    pending || check.error === undefined ? "text-fg-3" : "text-deny"
                  )}
                >
                  {pending
                    ? "checking policies"
                    : check.error === undefined
                    ? check.note
                    : `${check.error}: ${check.note}`}
                </span>
              </span>
            </li>
          )
        })}
      </ol>
      <span className="text-fg-4">{"// nothing was signed or sent"}</span>
    </div>
  )
}

/* ---------- Status ---------- */

type Tone = "neutral" | "allow" | "warn" | "deny"

interface Event {
  readonly label: string
  readonly tone: Tone
  /** What is left of the day's limit after this event, in USDC. */
  readonly left: number
}

const LIMIT = 200

const EVENTS: ReadonlyArray<Event> = [
  { label: "Session enabled on Base", tone: "neutral", left: 200 },
  { label: "Paid shop.eth 25 USDC", tone: "allow", left: 175 },
  { label: "Paid api.eth 60 USDC", tone: "allow", left: 115 },
  { label: "Paid data.eth 75 USDC", tone: "allow", left: 40 },
  { label: "80% of today's limit used", tone: "warn", left: 40 },
  { label: "Refused 50 USDC, over the limit", tone: "deny", left: 40 },
  { label: "Revoked on every chain", tone: "deny", left: 0 }
]

const DOT: Record<Tone, string> = {
  neutral: "bg-fg-2",
  allow: "bg-allow",
  warn: "bg-warn",
  deny: "bg-deny"
}

const STEP = 44

/** `Grant.watchStatus`: the day's limit drains as events stream in, newest on top, until the grant is revoked. */
export function StatusFeed() {
  const box = useRef<HTMLDivElement>(null)
  const tick = useTicker(box, 1300, 5)
  const cycle = Math.floor(tick / (EVENTS.length + 1))
  const at = tick % (EVENTS.length + 1)
  // One beat of rest after revoking, then the day starts over.
  const shown = Math.min(at, EVENTS.length - 1)
  const current = EVENTS[shown] ?? EVENTS[0]!
  const used = (LIMIT - current.left) / LIMIT
  const recent = Array.from({ length: 4 }, (_, i) => shown - i).filter((n) => n >= 0)
  return (
    <div ref={box} className="grid gap-6 p-6">
      <div className="grid gap-3">
        <div className="flex items-baseline justify-between gap-4">
          <span className="font-mono text-[12.5px] text-fg-3">Left today</span>
          <span className="font-mono text-[12.5px] text-fg-3">
            <span className="text-[22px] font-medium tracking-[-0.02em] text-fg-1 tabular-nums">
              {current.left.toFixed(2)}
            </span>{" "}
            / {LIMIT} USDC
          </span>
        </div>
        <span className="h-1.5 overflow-hidden rounded-full bg-line-1">
          <span
            className={cn(
              "block h-full origin-left rounded-full transition-[scale,background-color] duration-700 ease-(--ease-glide)",
              used >= 0.8 ? "bg-warn" : "bg-fg-2"
            )}
            style={{ scale: `${1 - used} 1` }}
          />
        </span>
      </div>
      <ol className="relative m-0 list-none p-0" style={{ height: STEP * 4 - 12 }}>
        {recent.map((n, i) => {
          const event = EVENTS[n] ?? EVENTS[0]!
          return (
            <li
              key={`${cycle}-${n}`}
              className="absolute inset-x-0 top-0 flex h-8 items-center gap-3 text-[14px] transition-[translate,opacity] duration-500 ease-(--ease-glide) starting:-translate-y-2 starting:opacity-0"
              style={{ translate: `0 ${i * STEP}px`, opacity: 1 - i * 0.26 }}
            >
              <span className={cn("size-2 shrink-0 rounded-full", DOT[event.tone])} />
              <span className={cn("truncate", event.tone === "deny" ? "text-deny" : "text-fg-1")}>{event.label}</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
