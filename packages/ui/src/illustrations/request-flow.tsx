import { useEffect, useRef, useState } from "react"
import { chainLogo, protocolLogo } from "../assets/logos.ts"
import { useReducedMotion } from "../hooks/use-reduced-motion.ts"
import { useTicker } from "../hooks/use-ticker.ts"
import { Icon } from "../icons/icon.tsx"
import { CheckIcon, PasskeyIcon } from "../icons/set.tsx"
import { cn } from "../lib/cn.ts"
import { Window } from "./window.tsx"

/* A Morpho agent asks for access and its owner approves it, played as one loop while on screen: the command is typed,
   the agent writes its request, the link reaches the owner, a passkey confirms it, and the agent carries on. Every
   line keeps its place from the start (only opacity and position move), so nothing shifts as it plays. */

/** Beats of the loop, one tick apart. */
const BEAT = {
  reply: 2,
  request: 3,
  link: 4,
  received: 5,
  confirming: 7,
  approved: 8,
  done: 9
} as const
/** Ticks per loop, including a pause on the final frame. */
const LOOP = 13

const COMMAND = "deposit idle USDC into the best Morpho vault"

const shown = (on: boolean) =>
  cn("transition-[opacity,translate] duration-500 ease-(--ease-glide)", on ? "opacity-100" : "translate-y-1 opacity-0")

const BRAILLE = "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏"

/** The spinner CLIs use: braille dots stepping round. */
function Spinner() {
  const reduce = useReducedMotion()
  const [frame, setFrame] = useState(0)
  useEffect(() => {
    if (reduce) return
    const timer = setInterval(() => setFrame((n) => (n + 1) % BRAILLE.length), 80)
    return () => clearInterval(timer)
  }, [reduce])
  return <span className="inline-block w-[1ch] text-fg-2">{BRAILLE[frame]}</span>
}

function Cursor() {
  return (
    <span className="inline-block h-[1.15em] w-[0.6em] translate-y-[0.2em] bg-fg-2 animate-[blink_1.1s_steps(1)_infinite] motion-reduce:animate-none" />
  )
}

function Prompt() {
  return (
    <span className="text-fg-4">
      <span className="text-fg-3">~/</span> <span className="text-allow">❯</span>
      {" "}
    </span>
  )
}

function AgentTerminal({ at, loop }: { readonly at: number; readonly loop: number }) {
  return (
    <Window title="morpho-agent" className="h-full">
      <div className="grid content-start gap-1 px-5 py-4 font-mono text-[12.5px] leading-[1.75]">
        <span className="flex whitespace-nowrap text-fg-1">
          <Prompt />
          <span
            key={loop}
            className="ms-[1ch] inline-block overflow-hidden animate-[type_1.6s_steps(44)_both] motion-reduce:animate-none"
            style={{ width: `${COMMAND.length}ch` }}
          >
            {COMMAND}
          </span>
        </span>
        <span className={cn("mt-2 text-fg-2", shown(at >= BEAT.reply))}>
          <span className="text-fg-1">●</span> I need permission to deposit into Morpho. Requesting access:
        </span>
        <span className={cn("grid ps-4 text-fg-3", shown(at >= BEAT.request))}>
          <span>├─ deposit USDC into Morpho vaults on Base</span>
          <span>├─ up to 5,000 USDC a week</span>
          <span>└─ for 30 days</span>
        </span>
        <span className={cn("ps-4 text-fg-3", shown(at >= BEAT.link))}>
          Approve at{" "}
          <span className="text-fg-1 underline decoration-line-2 underline-offset-4">namera.ai/approve#nmrq1_9fK2</span>
        </span>
        <span className={cn("mt-1 flex items-center gap-2", shown(at >= BEAT.link))}>
          {at >= BEAT.approved ?
            (
              <span className="text-fg-1">
                <span className="text-allow">✔</span> Approved. Session enabled on Base.
              </span>
            ) :
            (
              <span className="flex items-center gap-2 text-fg-3">
                <Spinner />
                Waiting for approval
              </span>
            )}
        </span>
        <span className={cn("mt-1 text-fg-2", shown(at >= BEAT.done))}>
          <span className="text-fg-1">●</span> Deposited 1,200 USDC into a Morpho vault.
        </span>
        <span className={cn("mt-2 whitespace-nowrap", shown(at >= BEAT.done))}>
          <Prompt />
          <Cursor />
        </span>
      </div>
    </Window>
  )
}

const PERMISSIONS: ReadonlyArray<readonly [label: string, value: string]> = [
  ["Action", "Deposit into Morpho vaults"],
  ["Token", "USDC"],
  ["Limit", "5,000 USDC a week"],
  ["Expires", "In 30 days"]
]

function ApprovalSheet({ at }: { readonly at: number }) {
  const received = at >= BEAT.received
  const confirming = at >= BEAT.confirming && at < BEAT.approved
  const approved = at >= BEAT.approved
  return (
    <Window title="namera.ai/approve" className="h-full">
      <div className={cn("grid gap-5 p-5 transition-opacity duration-500", received ? "opacity-100" : "opacity-30")}>
        <div className="flex items-center gap-3">
          <img src={protocolLogo("morpho")} alt="" width={36} height={36} className="rounded-[10px]" />
          <span className="grid">
            <span className="text-[15px] font-medium text-fg-1">Morpho Agent</span>
            <span className="text-[13px] text-fg-3">wants to act for your account</span>
          </span>
          <span className="ml-auto flex items-center gap-1.5 rounded-full bg-ink-3 py-1 pr-2.5 pl-2 text-[12px] text-fg-2 shadow-[inset_0_0_0_1px_var(--line-1)]">
            <img src={chainLogo("base")} alt="" width={12} height={12} />
            Base
          </span>
        </div>
        <dl className="m-0 grid rounded-xl bg-[#0e0f11] px-4 shadow-[inset_0_0_0_1px_var(--line-1)]">
          {PERMISSIONS.map(([label, value], i) => (
            <div
              key={label}
              className={cn(
                "flex items-center justify-between gap-4 py-2.5 text-[13.5px]",
                i > 0 && "border-t border-line-1",
                shown(received)
              )}
              style={{ transitionDelay: received ? `${i * 80}ms` : "0ms" }}
            >
              <dt className="text-fg-3">{label}</dt>
              <dd className="m-0 text-fg-1">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex gap-2">
          <span
            className={cn(
              "flex h-10 flex-1 items-center justify-center gap-2 rounded-xl text-[14px] font-medium transition-colors duration-300",
              approved ? "bg-[#0c2219] text-allow" : "bg-white text-black"
            )}
          >
            <span className="relative grid place-items-center">
              {confirming && (
                <span className="absolute size-6 rounded-full border border-black/30 animate-[tap_1.1s_ease-out_infinite]" />
              )}
              <Icon icon={approved ? CheckIcon : PasskeyIcon} size={15} />
            </span>
            {approved ? "Approved" : confirming ? "Confirming with passkey" : "Approve with passkey"}
          </span>
          <span className="flex h-10 items-center rounded-xl bg-ink-3 px-4 text-[14px] text-fg-2 shadow-[inset_0_0_0_1px_var(--line-2)]">
            Adjust
          </span>
        </div>
      </div>
    </Window>
  )
}

/** The request link travelling from the terminal to the owner: a hairline with a dot that runs once per request. */
function Handoff({ at }: { readonly at: number }) {
  const sending = at >= BEAT.link && at <= BEAT.received
  return (
    <div aria-hidden="true" className="absolute top-1/2 left-1/2 hidden h-px w-14 -translate-1/2 bg-line-2 md:block">
      <span
        key={sending ? "sending" : "idle"}
        className={cn(
          "absolute top-1/2 left-0 size-1.5 -translate-y-1/2 rounded-full bg-fg-1",
          sending ? "animate-[handoff_1.2s_var(--ease-glide)_both]" : "opacity-0"
        )}
      />
    </div>
  )
}

export function RequestFlow() {
  const box = useRef<HTMLDivElement>(null)
  const tick = useTicker(box, 900, BEAT.done)
  const at = tick % LOOP
  const loop = Math.floor(tick / LOOP)
  return (
    <div ref={box} className="relative grid gap-6 md:grid-cols-2 md:gap-14">
      <AgentTerminal at={at} loop={loop} />
      <ApprovalSheet at={at} />
      <Handoff at={at} />
    </div>
  )
}
