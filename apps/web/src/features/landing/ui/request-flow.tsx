import { Icon } from "@namera-ai/ui/icons/icon"
import { CheckIcon, ExpiryIcon, PasskeyIcon, SpendIcon, TransferIcon } from "@namera-ai/ui/icons/set"
import { cn } from "@namera-ai/ui/lib/cn"
import { useRef } from "react"
import { useTicker } from "./use-ticker.ts"
import { Window } from "./window.tsx"

/* An agent asks for access and its owner approves it, played as one short loop while on screen: the agent writes its
   request, the link reaches the owner, the owner confirms with a passkey, and the agent picks up its session. Every
   line keeps its place from the start (only opacity and position move), so nothing shifts as it plays. */

/** Beats of the loop, one tick apart. */
const BEAT = {
  prompt: 0,
  reply: 1,
  request: 2,
  link: 3,
  received: 4,
  confirming: 6,
  approved: 7,
  enabled: 8
} as const
/** Ticks per loop, including a pause on the final frame. */
const LOOP = 12

const shown = (on: boolean) =>
  cn("transition-[opacity,translate] duration-500 ease-(--ease-glide)", on ? "opacity-100" : "translate-y-1 opacity-0")

function AgentTerminal({ at }: { readonly at: number }) {
  return (
    <Window title="Terminal" className="h-full">
      <div className="grid gap-2.5 p-5 font-mono text-[12.5px] leading-relaxed">
        <span className={cn("text-fg-1", shown(at >= BEAT.prompt))}>
          <span className="text-fg-4">&gt;</span>pay this week's invoices from Acme
        </span>
        <span className={cn("text-fg-3", shown(at >= BEAT.reply))}>
          I need permission to pay acme.eth. Requesting access:
        </span>
        <span className={cn("grid gap-0.5 border-l border-line-2 ps-3 text-fg-2", shown(at >= BEAT.request))}>
          <span>pay acme.eth</span>
          <span>up to 1,500 USDC a week</span>
          <span>for 7 days</span>
        </span>
        <span className={cn("text-fg-3", shown(at >= BEAT.link))}>
          Approve here:{" "}
          <span className="text-fg-1 underline decoration-line-2 underline-offset-4">
            namera.ai/approve#nmrq1_9fK2…
          </span>
        </span>
        <span className={cn("flex items-center gap-2", shown(at >= BEAT.link))}>
          {at >= BEAT.enabled ?
            (
              <span className="flex items-center gap-2 text-allow">
                <Icon icon={CheckIcon} size={13} />
                approved, session enabled on Base
              </span>
            ) :
            (
              <span className="flex items-center gap-2 text-fg-4">
                <span className="size-2.5 animate-spin rounded-full border border-fg-4 border-t-transparent" />
                waiting for approval
              </span>
            )}
        </span>
      </div>
    </Window>
  )
}

const ASKS = [
  { icon: TransferIcon, text: "Pay acme.eth" },
  { icon: SpendIcon, text: "Up to 1,500 USDC a week" },
  { icon: ExpiryIcon, text: "Expires in 7 days" }
] as const

function ApprovalCard({ at }: { readonly at: number }) {
  const received = at >= BEAT.received
  const confirming = at >= BEAT.confirming && at < BEAT.approved
  const approved = at >= BEAT.approved
  return (
    <Window title="Approve request" className="h-full">
      <div className={cn("grid gap-5 p-5 transition-opacity duration-500", received ? "opacity-100" : "opacity-35")}>
        <div className="grid gap-1">
          <span className="text-[15px] font-medium text-fg-1">invoice-agent asks for access</span>
          <span className="text-[13.5px] text-fg-3">"To pay this week's invoices from Acme."</span>
        </div>
        <ul className="m-0 grid list-none gap-2 p-0">
          {ASKS.map((ask, i) => (
            <li
              key={ask.text}
              className={cn(
                "flex items-center gap-3 rounded-xl bg-[#0e0f11] px-3 py-2.5 text-[14px] text-fg-1 shadow-[inset_0_0_0_1px_var(--line-1)]",
                shown(received)
              )}
              style={{ transitionDelay: received ? `${i * 90}ms` : "0ms" }}
            >
              <Icon icon={ask.icon} size={15} className="text-fg-3" />
              {ask.text}
            </li>
          ))}
        </ul>
        <div className="flex gap-2">
          <span
            className={cn(
              "flex h-10 flex-1 items-center justify-center gap-2 rounded-xl text-[14px] font-medium transition-colors duration-300",
              approved ? "bg-[#0c2219] text-allow" : "bg-white text-black",
              confirming && "scale-[0.98]"
            )}
          >
            {approved ?
              <Icon icon={CheckIcon} size={15} /> :
              confirming ?
              (
                <span className="size-3.5 animate-spin rounded-full border-[1.5px] border-black/40 border-t-transparent" />
              ) :
              <Icon icon={PasskeyIcon} size={15} />}
            {approved ? "Approved" : confirming ? "Confirm with your passkey" : "Approve with passkey"}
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
  const sending = at >= BEAT.link && at < BEAT.received + 1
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
  const tick = useTicker(box, 850, BEAT.enabled)
  const at = tick % LOOP
  return (
    <div ref={box} className="relative grid gap-6 md:grid-cols-2 md:gap-14">
      <AgentTerminal at={at} />
      <ApprovalCard at={at} />
      <Handoff at={at} />
    </div>
  )
}
