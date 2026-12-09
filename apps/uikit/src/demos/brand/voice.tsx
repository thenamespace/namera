import { Badge } from "@namera-ai/ui/components/ui/badge"
import { Button } from "@namera-ai/ui/components/ui/button"
import { dialogDescriptionClass, dialogTitleClass } from "@namera-ai/ui/components/ui/dialog"
import { Empty, EmptyActions, EmptyDescription, EmptyMedia, EmptyTitle } from "@namera-ai/ui/components/ui/empty"
import { Icon, type IconSvgElement } from "@namera-ai/ui/icons/icon"
import { AgentIcon, CheckIcon, CloseIcon, KeyIcon, PlusIcon, WarningIcon } from "@namera-ai/ui/icons/set"
import { cn } from "@namera-ai/ui/lib/cn"
import type { ReactNode } from "react"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  title: "Voice",
  description: "We write like a receipt: what, how much, until when."
}

const principles: ReadonlyArray<readonly [string, ReactNode]> = [
  [
    "exact",
    <>
      Say <em>exactly</em> what it can do.
    </>
  ],
  ["numbers", <>Numbers over adjectives.</>],
  ["time", <>Name the time, not the mood.</>],
  [
    "risk",
    <>
      Tell the truth about <em>risk</em>.
    </>
  ]
]

const pairs = [
  {
    say: "This agent can spend up to 200 USDC a day.",
    not: "Unlock limitless autonomous potential.",
    why: "A limit, a token, a period."
  },
  {
    say: "Revoked. The key stopped working at 14:02.",
    not: "Oops! Something went wrong.",
    why: "What happened, and when."
  },
  {
    say: "Release candidate. Audited internally with AI-assisted security audits.",
    not: "Bank-grade security.",
    why: "No claims we can't back."
  },
  { say: "Expires Friday at 09:00 UTC.", not: "Your session is valid for a while.", why: "A date beats a feeling." },
  {
    say: "Blocked: transfer to 0x91c2…04ad is not in this grant.",
    not: "Transaction failed. Please try again.",
    why: "Point at the rule that said no."
  }
] as const

const use = ["session", "grant", "policy", "revoke", "agent", "passkey", "expires", "limit", "allowed", "blocked"]
const avoid: ReadonlyArray<readonly [string, string?]> = [
  ["unlock"],
  ["seamless"],
  ["empower"],
  ["supercharge"],
  ["bank-grade"],
  ["military-grade"],
  ["oops"],
  ["magic"],
  ["trustless", "verifiable on-chain"],
  ["web3", "on-chain"]
]

function Tag(
  { icon, tone, children }: {
    readonly icon: IconSvgElement
    readonly tone: "allow" | "deny"
    readonly children: ReactNode
  }
) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-mono text-label uppercase",
        tone === "allow" ? "text-allow" : "text-deny"
      )}
    >
      <Icon icon={icon} size={13} />
      {children}
    </span>
  )
}

function Specimen(
  { caption, className, children }: {
    readonly caption: string
    readonly className?: string
    readonly children: ReactNode
  }
) {
  return (
    <figure className={cn("m-0 grid min-w-0 content-start gap-5", className)}>
      <figcaption className="text-[13px] text-fg-3">{caption}</figcaption>
      {children}
    </figure>
  )
}

export default function VoiceDemo() {
  return (
    <div className="grid gap-16">
      <Preview className="grid items-start grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {principles.map(([key, principle], i) => (
          <figure key={key} className="m-0 grid content-start gap-4">
            <span className="font-mono text-label text-fg-4">0{i + 1}</span>
            <p className="m-0 font-display text-[28px] leading-[1.1] text-balance text-fg-1 [&_em]:italic">
              {principle}
            </p>
          </figure>
        ))}
      </Preview>

      <Preview label="Say this, not that" className="grid items-stretch gap-0">
        <div className="hidden gap-x-12 pb-3 md:grid md:grid-cols-2">
          <Tag icon={CheckIcon} tone="allow">Say</Tag>
          <Tag icon={CloseIcon} tone="deny">Not</Tag>
        </div>
        {pairs.map((pair) => (
          <div key={pair.say} className="grid gap-x-12 gap-y-3 border-t border-line-1 py-5 md:grid-cols-2">
            <div className="grid content-start gap-1.5">
              <span className="md:hidden">
                <Tag icon={CheckIcon} tone="allow">Say</Tag>
              </span>
              <p className="m-0 text-[15px] text-fg-1">{pair.say}</p>
              <span className="text-[13px] text-fg-3">{pair.why}</span>
            </div>
            <div className="grid content-start gap-1.5">
              <span className="md:hidden">
                <Tag icon={CloseIcon} tone="deny">Not</Tag>
              </span>
              <p className="m-0 text-[15px] text-fg-3 line-through decoration-fg-4">{pair.not}</p>
            </div>
          </div>
        ))}
      </Preview>

      <Preview label="Words" className="grid items-start gap-x-12 gap-y-10 md:grid-cols-2">
        <div className="grid content-start gap-4">
          <Tag icon={CheckIcon} tone="allow">Use</Tag>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {use.map((word) => (
              <li key={word}>
                <Badge size="lg">{word}</Badge>
              </li>
            ))}
          </ul>
        </div>
        <div className="grid content-start gap-4">
          <Tag icon={CloseIcon} tone="deny">Avoid</Tag>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {avoid.map(([word, instead]) => (
              <li key={word}>
                <Badge size="lg" variant="outline" className="gap-2">
                  <span className="text-fg-3 line-through">{word}</span>
                  {instead !== undefined && <span className="font-normal text-fg-2">say {instead}</span>}
                </Badge>
              </li>
            ))}
          </ul>
        </div>
      </Preview>

      <Preview label="In the product" className="grid items-start gap-x-12 gap-y-14 md:grid-cols-6">
        <Specimen caption="Buttons say a verb and its object" className="md:col-span-3">
          <div className="flex flex-wrap gap-2">
            <Button variant="primary">
              <Icon icon={KeyIcon} />
              Sign grant
            </Button>
            <Button>Review policies</Button>
            <Button variant="danger">Revoke on all chains</Button>
          </div>
        </Specimen>

        <Specimen caption="Errors name the rule and the fix" className="md:col-span-3">
          <div className="flex w-full max-w-sm items-start gap-3 rounded-xl bg-ink-0 p-4 shadow-[inset_0_0_0_1px_#52222a]">
            <Icon icon={WarningIcon} size={17} className="mt-px shrink-0 text-deny" />
            <div className="grid gap-1 text-[13.5px]">
              <b className="font-sans font-medium text-fg-1">This session has no gas limit.</b>
              <span className="text-fg-2">Add Policy.gas before you sign.</span>
              <code className="mt-1 font-mono text-[11.5px] text-deny">GAS_LIMIT_REQUIRED</code>
            </div>
          </div>
        </Specimen>

        <Specimen caption="Empty state" className="md:col-span-2">
          <Empty frame="plain" className="justify-self-start p-0">
            <EmptyMedia variant="icon">
              <Icon icon={AgentIcon} />
            </EmptyMedia>
            <EmptyTitle>No agents yet</EmptyTitle>
            <EmptyDescription>Grant one a session to start.</EmptyDescription>
            <EmptyActions>
              <Button size="sm">
                <Icon icon={PlusIcon} />
                New session
              </Button>
            </EmptyActions>
          </Empty>
        </Specimen>

        <Specimen caption="Confirmation" className="md:col-span-2">
          <div className="grid w-full max-w-xs gap-3 rounded-[24px] bg-ink-0 p-5 shadow-lift-3">
            <h3 className={dialogTitleClass}>Revoke trading-bot?</h3>
            <p className={dialogDescriptionClass}>The key stops working on Base and Sepolia. This can't be undone.</p>
            <div className="mt-1 flex justify-end gap-2">
              <Button size="sm" variant="ghost">Keep</Button>
              <Button size="sm" variant="danger">Revoke</Button>
            </div>
          </div>
        </Specimen>

        <Specimen caption="Toast and banner" className="md:col-span-2">
          <div className="grid w-full max-w-xs gap-2.5">
            <div className="flex items-start gap-3 rounded-2xl bg-ink-2 px-4 py-3.5 shadow-[0_0_0_1px_var(--line-2),0_16px_32px_-12px_rgb(0_0_0/0.7)]">
              <Icon icon={CheckIcon} size={17} className="mt-px shrink-0 text-allow" />
              <div className="grid gap-0.5">
                <b className="font-sans text-sm font-medium text-fg-1">Grant signed</b>
                <span className="text-[13px] text-fg-3">Expires in 7 days</span>
              </div>
            </div>
            <div className="flex items-start gap-2.5 rounded-xl bg-[#2a1f0c] px-3.5 py-3 text-[13px] text-warn shadow-[inset_0_0_0_1px_#4f3a17]">
              <Icon icon={WarningIcon} size={15} className="mt-px shrink-0" />
              Release candidate. Audited internally with AI-assisted security audits.
            </div>
          </div>
        </Specimen>
      </Preview>
    </div>
  )
}
