import { CopyButton } from "@namera-ai/ui/code/code-block"
import { Badge } from "@namera-ai/ui/components/ui/badge"
import { Button } from "@namera-ai/ui/components/ui/button"
import { Card } from "@namera-ai/ui/components/ui/card"
import { SegmentedControl, SegmentedControlItem } from "@namera-ai/ui/components/ui/segmented-control"
import { Icon } from "@namera-ai/ui/icons/icon"
import { BlockedIcon, CheckIcon, PasskeyIcon, RefreshIcon, WarningIcon } from "@namera-ai/ui/icons/set"
import { cn } from "@namera-ai/ui/lib/cn"
import { Reveal } from "@namera-ai/ui/motion/reveal"
import { TextMorph } from "@namera-ai/ui/motion/text-morph"
import { IconTile } from "@namera-ai/ui/three/icon-tile"
import { useMemo, useState } from "react"

interface Risk {
  readonly tone: "deny" | "warn"
  readonly code: string
  readonly text: string
}

interface Grant {
  readonly agent: string
  readonly lines: ReadonlyArray<readonly [verb: string, rest: string]>
  readonly until: string
  readonly length: string
  readonly chains: ReadonlyArray<string>
  readonly risks: ReadonlyArray<Risk>
}

const GRANTS = {
  scoped: {
    agent: "trading-bot",
    lines: [
      ["Spend", "up to 50 USDC per day"],
      ["Call", "exactInputSingle on Uniswap V3 Router"],
      ["Send", "at most 10 transactions per hour"],
      ["Pay gas", "up to 0.01 ETH per day"]
    ],
    until: "Dec 13, 09:00 UTC",
    length: "7 days",
    chains: ["Base", "Base Sepolia"],
    risks: []
  },
  broad: {
    agent: "research-agent",
    lines: [
      ["Spend", "up to 2,000 USDC per week"],
      ["Call", "any contract, any function"]
    ],
    until: "Apr 5, 2027",
    length: "120 days",
    chains: ["Base", "Sepolia", "Arbitrum Sepolia", "OP Sepolia"],
    risks: [
      {
        tone: "deny",
        code: "GAS_LIMIT_REQUIRED",
        text: "No gas limit. The agent sets fees and the account pays them."
      },
      { tone: "warn", code: "ANY_CALL", text: "Policy.anyCall lets the agent call any contract." },
      { tone: "warn", code: "LONG_SESSION", text: "Lasts more than 90 days. Prefer short sessions you renew." }
    ]
  }
} satisfies Record<string, Grant>

type GrantKind = keyof typeof GRANTS

const ALPHABET = "abcdefghijkmnpqrstuvwxyz23456789"

/** A made-up token in the `nmr1_` shape, seeded so each signing gives a new one. */
function exampleToken(seed: number): string {
  let x = (seed * 2654435761) >>> 0 || 1
  let token = "nmr1_"
  for (let i = 0; i < 148; i++) {
    x ^= x << 13
    x ^= x >>> 17
    x ^= x << 5
    x >>>= 0
    token += ALPHABET[x % 32]
  }
  return token
}

export type SignState = "idle" | "waiting" | "signed"

const SIGN_LABEL: Record<SignState, string> = {
  idle: "Sign with passkey",
  waiting: "Waiting for passkey",
  signed: "Signed"
}

export function SignButton(
  { state, onSign, disabled = false, className }: {
    readonly state: SignState
    readonly onSign?: () => void
    readonly disabled?: boolean
    readonly className?: string
  }
) {
  return (
    <Button
      variant="primary"
      size="lg"
      disabled={disabled}
      aria-busy={state === "waiting"}
      className={cn(className)}
      {...(onSign === undefined ? {} : { onClick: onSign })}
    >
      <Icon
        icon={state === "signed" ? CheckIcon : PasskeyIcon}
        className={cn(state === "signed" && "text-[#0c7a4b]", state === "waiting" && "animate-pulse")}
      />
      <TextMorph>{SIGN_LABEL[state]}</TextMorph>
    </Button>
  )
}

const label = "font-mono text-label text-fg-3 uppercase"

/** A grant as the owner reviews it: one plain line per policy, risks in colour, then a passkey signature. */
export function GrantReview() {
  const [kind, setKind] = useState<GrantKind>("scoped")
  const [state, setState] = useState<SignState>("idle")
  const [seed, setSeed] = useState(7)
  const grant: Grant = GRANTS[kind]
  const token = useMemo(() => exampleToken(seed), [seed])
  const blocked = grant.risks.some((risk) => risk.tone === "deny")

  const sign = () => {
    if (state !== "idle") return
    setState("waiting")
    setTimeout(() => setState("signed"), 1700)
  }
  const reset = () => {
    setState("idle")
    setSeed((s) => s + 1)
  }

  return (
    <div className="grid w-full justify-items-center gap-5">
      <SegmentedControl
        aria-label="Example grant"
        value={kind}
        onValueChange={(value) => {
          if (value !== null && value !== kind && state !== "waiting") {
            setKind(value as GrantKind)
            reset()
          }
        }}
      >
        <SegmentedControlItem value="scoped">Scoped</SegmentedControlItem>
        <SegmentedControlItem value="broad">Broad</SegmentedControlItem>
      </SegmentedControl>

      <Card className="w-full max-w-[480px] gap-0 overflow-hidden rounded-[20px] bg-ink-1 p-0 shadow-lift-3">
        <header className="flex items-center gap-3.5 px-5 pt-5 pb-3">
          <IconTile kind="grant" size={56} />
          <div className="grid min-w-0 gap-1.5">
            <span className={label}>Review grant</span>
            <h3 className="m-0 truncate text-[17px] leading-tight font-normal tracking-[-0.015em] text-fg-2">
              <b className="font-medium text-fg-1">{grant.agent}</b> will be able to
            </h3>
          </div>
        </header>

        <ul className="m-0 grid list-none divide-y divide-line-1 px-5 pb-2">
          {grant.lines.map(([verb, rest]) => (
            <li key={verb + rest} className="grid grid-cols-[76px_minmax(0,1fr)] gap-3 py-2.5 text-[14.5px]">
              <span className="text-[13px] leading-[22px] text-fg-3">{verb}</span>
              <span className="leading-[22px] text-fg-1">{rest}</span>
            </li>
          ))}
        </ul>

        <dl className="m-0 grid gap-2.5 border-t border-line-1 bg-ink-0/40 px-5 py-4">
          <div className="grid grid-cols-[76px_minmax(0,1fr)] items-center gap-3">
            <dt className={label}>Expires</dt>
            <dd className="m-0 text-sm text-fg-1">
              Until {grant.until} <span className="ml-1 text-fg-3 tabular-nums">{grant.length}</span>
            </dd>
          </div>
          <div className="grid grid-cols-[76px_minmax(0,1fr)] items-center gap-3">
            <dt className={label}>Chains</dt>
            <dd className="m-0 flex flex-wrap gap-1.5">
              {grant.chains.map((chain) => <Badge key={chain}>{chain}</Badge>)}
            </dd>
          </div>
          <div className="grid grid-cols-[76px_minmax(0,1fr)] items-center gap-3">
            <dt className={label}>Signer</dt>
            <dd className="m-0 font-mono text-[12.5px] text-fg-2">0x7a3f…c91e</dd>
          </div>
        </dl>

        {grant.risks.length > 0 && (
          <ul className="m-0 grid list-none gap-1.5 border-t border-line-1 px-4 py-3">
            {grant.risks.map((risk) => (
              <li
                key={risk.code}
                className={cn(
                  "grid grid-cols-[16px_minmax(0,1fr)] items-start gap-2.5 rounded-[10px] px-3 py-2.5 text-[13px] leading-snug sm:grid-cols-[16px_minmax(0,1fr)_auto]",
                  risk.tone === "deny"
                    ? "bg-deny/10 text-deny shadow-[inset_0_0_0_1px_rgb(255_97_102/0.22)]"
                    : "bg-warn/10 text-warn shadow-[inset_0_0_0_1px_rgb(245_183_78/0.2)]"
                )}
              >
                <Icon icon={risk.tone === "deny" ? BlockedIcon : WarningIcon} size={15} className="mt-px" />
                <span>{risk.text}</span>
                <code className="font-mono text-[10.5px] leading-[18px] opacity-75 max-sm:col-start-2">
                  {risk.code}
                </code>
              </li>
            ))}
          </ul>
        )}

        <footer className="border-t border-line-1 px-5 pt-4 pb-5">
          {state === "signed" ?
            (
              <Reveal className="grid gap-3">
                <Badge tone="allow" dot className="justify-self-start">Grant signed</Badge>
                <div className="flex min-w-0 items-center gap-2 rounded-xl bg-ink-0 py-1 pr-1 pl-3 shadow-hairline">
                  <code className="min-w-0 flex-1 truncate font-mono text-[12.5px] text-fg-1">
                    {token.slice(0, 14)}…{token.slice(-8)}
                  </code>
                  <CopyButton value={token} label="Copy grant token" />
                </div>
                <p className="m-0 text-[13px] text-fg-3">Give this to the agent. It works until {grant.until}.</p>
                <Button size="sm" variant="ghost" className="-ml-2 justify-self-start" onClick={reset}>
                  <Icon icon={RefreshIcon} />
                  Sign again
                </Button>
              </Reveal>
            ) :
            (
              <div className="grid gap-3 text-center">
                <SignButton state={state} onSign={sign} disabled={blocked} className="w-full" />
                <p className={cn("m-0 text-[13px]", blocked ? "text-deny" : "text-fg-3")}>
                  {blocked
                    ? "Add Policy.gas before signing."
                    : state === "waiting"
                    ? "Confirm on your device."
                    : "Signs with the account's passkey on this device."}
                </p>
              </div>
            )}
        </footer>
      </Card>
    </div>
  )
}
