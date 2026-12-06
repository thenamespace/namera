import { Icon } from "@namera-ai/ui/icons/icon"
import { CheckIcon, CloseIcon, PasskeyIcon } from "@namera-ai/ui/icons/set"
import { cn } from "@namera-ai/ui/lib/cn"
import type { ReactNode } from "react"
import { Section, SectionHeader } from "../primitives.tsx"

function Cell(
  { title, body, className, children }: {
    readonly title: string
    readonly body: string
    readonly className?: string
    readonly children: ReactNode
  }
) {
  return (
    <div
      className={cn(
        "grid min-w-0 content-between gap-8 rounded-[22px] bg-ink-0 p-6 shadow-[inset_0_0_0_1px_var(--line-1)]",
        className
      )}
    >
      <div className="min-h-28 min-w-0">{children}</div>
      <div className="grid gap-1.5">
        <h3 className="m-0 font-sans text-[17px] font-medium tracking-[-0.02em] text-fg-1">{title}</h3>
        <p className="m-0 text-sm leading-relaxed text-fg-3">{body}</p>
      </div>
    </div>
  )
}

function Calls() {
  const calls = [
    ["USDC.transfer(merchant, 25)", true],
    ["USDC.transfer(stranger, 25)", false],
    ["Router.swap(…, recipient: you)", true],
    ["USDC.approve(anyone, max)", false]
  ] as const
  return (
    <ul className="m-0 grid list-none gap-2 p-0 font-mono text-[12px]">
      {calls.map(([call, ok]) => (
        <li key={call} className="flex items-center gap-2.5">
          <Icon icon={ok ? CheckIcon : CloseIcon} size={13} className={ok ? "text-allow" : "text-deny"} />
          <span className={ok ? "text-fg-1" : "text-fg-3 line-through decoration-fg-4"}>{call}</span>
        </li>
      ))}
    </ul>
  )
}

function Chains() {
  return (
    <div className="grid gap-2 font-mono text-[12px]">
      {["Base", "Optimism", "Arbitrum"].map((chain, index) => (
        <div
          key={chain}
          className="flex items-center justify-between rounded-lg bg-ink-1 px-3 py-2 shadow-[inset_0_0_0_1px_var(--line-1)]"
        >
          <span className="text-fg-2">{chain}</span>
          <span
            className="animate-[revoke_6s_ease-in-out_infinite] text-fg-3 motion-reduce:animate-none"
            style={{ animationDelay: `${index * 180}ms` }}
          >
            session
          </span>
        </div>
      ))}
    </div>
  )
}

function Passkey() {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-12 place-items-center rounded-2xl bg-ink-2 text-fg-1 shadow-[inset_0_0_0_1px_var(--line-2)]">
        <Icon icon={PasskeyIcon} size={22} />
      </span>
      <div className="grid gap-0.5 font-mono text-[12px]">
        <span className="text-fg-1">2 of 3 passkeys</span>
        <span className="text-fg-3">laptop · phone · key</span>
      </div>
    </div>
  )
}

function Sponsored() {
  return (
    <div className="grid gap-2 font-mono text-[12px]">
      <div className="flex justify-between text-fg-3">
        <span>gas · today</span>
        <span className="text-fg-1">0.0031 / 0.01 ETH</span>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-ink-3">
        <div className="h-full w-[31%] rounded-full bg-fg-1" />
      </div>
      <span className="text-fg-3">paid by Circle's paymaster, in USDC</span>
    </div>
  )
}

function TypedError() {
  return (
    <pre className="m-0 overflow-hidden rounded-xl bg-ink-1 p-3 font-mono text-[11.5px] leading-relaxed whitespace-pre-wrap text-fg-3 shadow-[inset_0_0_0_1px_var(--line-1)]">
      <span className="text-deny">SpendLimitExceeded</span>
      {"\n"}Spending 900 USDC would pass the daily limit.
      {"\n"}
      <span className="text-fg-2">Hint:</span> 75 USDC left, resets at 00:00 UTC.
    </pre>
  )
}

function Native() {
  return (
    <pre className="m-0 overflow-x-auto font-mono text-[12px] leading-[1.8] text-fg-3 [scrollbar-width:none]">
      <span className="text-fg-4">import</span> {"{ Grant }"} <span className="text-fg-4">from</span> <span className="text-[#9fe5c9]">"@namera-ai/sdk"</span>
      {"\n"}
      <span className="text-fg-4">import</span> {"{ Grant }"} <span className="text-fg-4">from</span> <span className="text-[#9fe5c9]">"@namera-ai/sdk/effect"</span>
      {"\n"}
      <span className="text-fg-4">import</span> {"{ Otel }"} <span className="text-fg-4">from</span> <span className="text-[#9fe5c9]">"@namera-ai/sdk/otel"</span>
    </pre>
  )
}

export function Guarantees() {
  return (
    <Section className="grid gap-12">
      <SectionHeader
        eyebrow="What you get"
        title="The parts that are hard to get right."
        lede="Namera handles the session plumbing, so you decide what an agent may do, not how it's enforced."
      />
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        <Cell
          title="Deny by default"
          body="An agent may only make the calls a policy allows. Everything else fails on chain."
          className="lg:row-span-1"
        >
          <Calls />
        </Cell>
        <Cell
          title="Revoke everywhere"
          body="One owner signature removes the session on every chain it was enabled on."
        >
          <Chains />
        </Cell>
        <Cell
          title="Passkey owners"
          body="Face ID or a security key owns the account. Up to 16 passkeys, with a threshold."
        >
          <Passkey />
        </Cell>
        <Cell
          title="Gas without ETH"
          body="Sponsored operations or USDC gas through Circle, still capped by the session."
        >
          <Sponsored />
        </Cell>
        <Cell
          title="Errors that explain"
          body="Every refusal decodes to a typed error with the policy, the numbers and a hint."
        >
          <TypedError />
        </Cell>
        <Cell
          title="viem and Effect native"
          body="A viem smart account for the agent, an Effect API for Effect programs, and OpenTelemetry spans."
        >
          <Native />
        </Cell>
      </div>
    </Section>
  )
}
