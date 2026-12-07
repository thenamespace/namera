import { Bars } from "@namera-ai/ui/components/brand/mark"
import { Badge } from "@namera-ai/ui/components/ui/badge"
import { Button } from "@namera-ai/ui/components/ui/button"
import { Card } from "@namera-ai/ui/components/ui/card"
import { Textarea } from "@namera-ai/ui/components/ui/textarea"
import { useReducedMotion } from "@namera-ai/ui/hooks/use-reduced-motion"
import { Icon, type IconSvgElement } from "@namera-ai/ui/icons/icon"
import {
  ArrowUpRightIcon,
  EditIcon,
  ExpiryIcon,
  GasIcon,
  LinkIcon,
  RateLimitIcon,
  RefreshIcon,
  SpendIcon,
  WarningIcon
} from "@namera-ai/ui/icons/set"
import { cn } from "@namera-ai/ui/lib/cn"
import { Reveal, RevealGroup, RevealItem } from "@namera-ai/ui/motion/reveal"
import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react"

const EXAMPLES = [
  ["Swap on Uniswap", "Give my agent access to swap up to 50 USDC a day on Uniswap, 10 trades an hour, for a week"],
  ["Pay invoices", "Pay invoices up to 500 USDC a month on Base for 30 days"],
  ["Mint on Zora", "Mint on Zora, 3 times an hour, for 24 hours"],
  ["Testnet only", "Spend 20 USDC a day on Base Sepolia"]
] as const

const CONTRACTS: Record<string, readonly [string, string]> = {
  uniswap: ["Uniswap V3 Router", "exactInputSingle"],
  zora: ["Zora 1155", "mint"],
  aave: ["Aave V3 Pool", "supply"]
}

const CHAINS: Record<string, string> = {
  "base sepolia": "Base Sepolia",
  base: "Base",
  sepolia: "Sepolia",
  arbitrum: "Arbitrum Sepolia",
  optimism: "OP Sepolia"
}

type PolicyKind = "spend" | "rate" | "call" | "expiry"

interface PolicyPart {
  readonly kind: PolicyKind
  readonly icon: IconSvgElement
  readonly name: string
  readonly value: string
  /** The [start, end) of the words it came from. */
  readonly at: readonly [number, number]
}

interface Draft {
  readonly policies: ReadonlyArray<PolicyPart>
  readonly chain?: { readonly name: string; readonly at: readonly [number, number] }
}

const span = (match: RegExpExecArray, skip = 0) => [match.index + skip, match.index + match[0].length] as const

/** Turns a sentence into the session it asks for. A stand-in for the real parser, enough to show the pattern. */
function parse(text: string): Draft {
  const policies: Array<PolicyPart> = []
  const spend = /(\d+(?:\.\d+)?)\s*(USDC|USDT|DAI|ETH)\s*(?:a|an|per|\/)\s*(hour|day|week|month)/i.exec(text)
  if (spend) {
    const value = `${spend[1]} ${spend[2]!.toUpperCase()} per ${spend[3]!.toLowerCase()}`
    policies.push({ kind: "spend", icon: SpendIcon, name: "Policy.spend", value, at: span(spend) })
  }
  const rate = /(\d+)\s*(?:trades|swaps|calls|times|transactions|txs)\s*(?:a|an|per)\s*(minute|hour|day)/i.exec(text)
  if (rate) {
    const value = `${rate[1]} per ${rate[2]!.toLowerCase()}`
    policies.push({ kind: "rate", icon: RateLimitIcon, name: "Policy.rateLimit", value, at: span(rate) })
  }
  const call = /\b(uniswap|zora|aave)\b/i.exec(text)
  if (call) {
    const [contract, fn] = CONTRACTS[call[1]!.toLowerCase()]!
    policies.push({
      kind: "call",
      icon: LinkIcon,
      name: "Policy.function",
      value: `${fn} on ${contract}`,
      at: span(call)
    })
  }
  const expiry = /for\s+(?:a|one|(\d+))\s*(hour|day|week|month)s?/i.exec(text)
  if (expiry) {
    const n = Number(expiry[1] ?? 1)
    const unit = expiry[2]!.toLowerCase()
    const value = `${n} ${n === 1 ? unit : `${unit}s`}`
    policies.push({ kind: "expiry", icon: ExpiryIcon, name: "Session.expiresIn", value, at: span(expiry) })
  }
  const chain = /\bon\s+(base sepolia|base|sepolia|arbitrum|optimism)\b/i.exec(text)
  return chain ? { policies, chain: { name: CHAINS[chain[1]!.toLowerCase()]!, at: span(chain, 3) } } : { policies }
}

const mark = "rounded-[4px] underline decoration-white/35 decoration-1 underline-offset-[5px]"
const hotMark = "bg-active/15 decoration-active shadow-[0_0_0_2px_rgb(74_163_255/0.15)]"

/** The sentence with each phrase that became a policy underlined; the hovered policy's phrase lights up. */
function Highlighted(
  { text, draft, hot }: { readonly text: string; readonly draft: Draft; readonly hot: string | null }
) {
  const marks = [...draft.policies, ...(draft.chain ? [{ kind: "chain", at: draft.chain.at }] : [])].sort((a, b) =>
    a.at[0] - b.at[0]
  )
  const out: Array<ReactNode> = []
  let i = 0
  for (const { kind, at } of marks) {
    if (at[0] < i) continue
    out.push(text.slice(i, at[0]))
    out.push(
      <mark key={at[0]} className={cn(mark, "text-fg-1 bg-transparent", hot === kind && hotMark)}>
        {text.slice(...at)}
      </mark>
    )
    i = at[1]
  }
  out.push(text.slice(i))
  return out
}

function PolicyRow(
  { icon, name, value, note }: {
    readonly icon: IconSvgElement
    readonly name: string
    readonly value: string
    readonly note?: string
  }
) {
  return (
    <>
      <span className="grid size-7 place-items-center rounded-lg bg-ink-3 text-fg-2 shadow-hairline transition-colors duration-(--duration-fast) group-hover/row:text-active">
        <Icon icon={icon} size={14} />
      </span>
      <span className="truncate font-mono text-[12.5px] text-fg-2 max-sm:hidden">{name}</span>
      <span className="text-[13.5px] font-medium text-fg-1 sm:text-right">
        {value}
        {note !== undefined && <span className="ml-1.5 font-normal text-fg-3">{note}</span>}
      </span>
    </>
  )
}

const row =
  "group/row grid min-h-11 py-1.5 grid-cols-[28px_minmax(0,1fr)] items-center gap-3 rounded-[10px] pr-3 pl-2 transition-colors duration-(--duration-fast) hover:bg-ink-2 sm:grid-cols-[28px_minmax(0,1fr)_auto]"

type Phase = "typing" | "idle" | "parsing" | "drafted"

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** A sentence box that drafts a session from what you type, then shows each policy it would add. */
export function AskBox() {
  const reduce = useReducedMotion()
  const [text, setText] = useState("")
  const [phase, setPhase] = useState<Phase>("typing")
  const [hot, setHot] = useState<string | null>(null)
  const [run, setRun] = useState({ sentence: EXAMPLES[0][1] as string, n: 0 })
  const draft = useMemo(() => (phase === "drafted" ? parse(text) : { policies: [] }), [phase, text])
  // Bumped by every new run or keystroke, so a stale typing loop or draft stops.
  const live = useRef(0)

  const startDraft = useCallback(async (id: number) => {
    setPhase("parsing")
    await wait(reduce ? 0 : 1100)
    if (live.current === id) setPhase("drafted")
  }, [reduce])

  useEffect(() => {
    const id = ++live.current
    const { sentence } = run
    let cancelled = false
    const stale = () => cancelled || live.current !== id
    const type = async () => {
      setPhase("typing")
      setText("")
      if (!reduce) {
        await wait(500)
        for (let i = 1; i <= sentence.length; i++) {
          if (stale()) return
          setText(sentence.slice(0, i))
          await wait(18 + Math.random() * 34 + (sentence[i - 1] === "," ? 160 : 0))
        }
        await wait(380)
      }
      if (stale()) return
      setText(sentence)
      void startDraft(id)
    }
    void type()
    return () => {
      cancelled = true
    }
  }, [run, reduce, startDraft])

  const submit = () => {
    if (text.trim() !== "") void startDraft(++live.current)
  }
  const scoped = draft.policies.some((p) => p.kind === "call")
  const hasExpiry = draft.policies.some((p) => p.kind === "expiry")

  return (
    <div className="relative z-1 grid w-full justify-items-center gap-3.5 px-3 pt-16 pb-10 sm:px-6 sm:pt-24 sm:pb-18">
      <Button
        size="sm"
        variant="ghost"
        className="absolute top-3.5 right-3.5"
        onClick={() => setRun((r) => ({ ...r, n: r.n + 1 }))}
      >
        <Icon icon={RefreshIcon} />
        Replay
      </Button>

      <div
        data-phase={phase}
        className="group/box relative w-full max-w-[680px] overflow-hidden rounded-[20px] bg-ink-1 shadow-lift-3 transition-shadow duration-(--duration-base) ease-glide focus-within:shadow-[0_0_0_1px_var(--line-3),0_16px_32px_-12px_rgb(0_0_0/0.6)]"
      >
        <div className="grid">
          <div
            aria-hidden="true"
            className="pointer-events-none col-start-1 row-start-1 min-h-[92px] px-4 pt-4 pb-1.5 text-[16px] leading-normal tracking-[-0.015em] wrap-break-word whitespace-pre-wrap text-fg-1 transition-colors duration-(--duration-base) group-data-[phase=parsing]/box:text-fg-2 sm:px-[22px] sm:pt-5 sm:pb-2 sm:text-[19px]"
          >
            {phase === "drafted" ? <Highlighted text={text} draft={draft} hot={hot} /> : text}
            {phase === "typing" && (
              <span className="mb-[-0.18em] ml-px inline-block h-[1.1em] w-0.5 animate-pulse rounded-[1px] bg-fg-1 motion-reduce:animate-none" />
            )}
            {"​"}
          </div>
          <Textarea
            aria-label="Ask Namera"
            placeholder="Give my agent access to…"
            rows={2}
            value={text}
            onChange={(event) => {
              live.current++
              setText(event.target.value)
              setPhase("idle")
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault()
                submit()
              }
            }}
            className="col-start-1 row-start-1 max-h-[220px] min-h-[92px] rounded-none bg-transparent px-4 pt-4 pb-1.5 text-[16px] leading-normal tracking-[-0.015em] text-transparent shadow-none selection:text-transparent sm:px-[22px] sm:pt-5 sm:pb-2 sm:text-[19px]"
          />
        </div>
        <div className="flex items-end justify-between gap-3 pt-2 pr-3 pb-3 pl-3 sm:pl-4">
          <div className="flex min-w-0 flex-wrap gap-1.5 max-sm:[&>*:nth-child(n+3)]:hidden">
            {EXAMPLES.map(([label, sentence]) => (
              <Button
                key={label}
                size="sm"
                variant="outline"
                className="h-7 rounded-full px-3 text-[12.5px] text-fg-2"
                onClick={() => setRun((r) => ({ sentence, n: r.n + 1 }))}
              >
                {label}
              </Button>
            ))}
          </div>
          <Button variant="primary" size="icon-sm" aria-label="Draft session" onClick={submit}>
            {phase === "parsing" ? <Bars size={12} /> : <Icon icon={ArrowUpRightIcon} className="-rotate-45" />}
          </Button>
        </div>
        {phase === "parsing" && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 animate-shimmer bg-[linear-gradient(100deg,transparent_30%,rgb(255_255_255/0.08)_48%,rgb(255_255_255/0.02)_56%,transparent_70%)] bg-size-[200%_100%] motion-reduce:hidden"
          />
        )}
      </div>

      {phase === "drafted" && (
        <Reveal key={text} className="w-full max-w-[680px]">
          <section aria-label="Drafted session">
            <Card className="gap-0 overflow-hidden rounded-[18px] bg-ink-1 p-0 shadow-lift-3">
              <header className="flex items-center justify-between gap-3 border-b border-line-1 px-[18px] pt-4 pb-3.5">
                <div className="grid min-w-0 gap-2">
                  <span className="font-mono text-label text-fg-3 uppercase">Draft session</span>
                  <b className="truncate text-[15px] leading-tight font-medium text-fg-1">
                    trading-bot{" "}
                    <span className="ml-1.5 font-mono text-[12.5px] font-normal text-fg-3">0x7a3f…c91e</span>
                  </b>
                </div>
                <Badge tone="active" dot>{draft.chain?.name ?? "Base"}</Badge>
              </header>
              <RevealGroup delay={0.12} step={0.07} className="grid p-1.5">
                {draft.policies.map((p) => (
                  <RevealItem
                    key={p.kind}
                    className={row}
                    onPointerEnter={() => setHot(p.kind)}
                    onPointerLeave={() => setHot(null)}
                  >
                    <PolicyRow icon={p.icon} name={p.name} value={p.value} />
                  </RevealItem>
                ))}
                <RevealItem className={row}>
                  <PolicyRow icon={GasIcon} name="Policy.gas" value="0.01 ETH per day" note="default" />
                </RevealItem>
                {!hasExpiry && (
                  <RevealItem className={row}>
                    <PolicyRow icon={ExpiryIcon} name="Session.expiresIn" value="24 hours" note="default" />
                  </RevealItem>
                )}
              </RevealGroup>
              {!scoped && (
                <p className="mx-3 mt-0 mb-1.5 flex items-center gap-2 rounded-[10px] bg-warn/10 px-3 py-2.5 text-[13px] text-warn shadow-[inset_0_0_0_1px_rgb(245_183_78/0.2)]">
                  <Icon icon={WarningIcon} size={14} />
                  No contract named, so the draft uses Policy.anyCall.
                  <code className="ml-auto font-mono text-[11px] opacity-80 max-sm:hidden">ANY_CALL</code>
                </p>
              )}
              <footer className="flex justify-end gap-2 border-t border-line-1 px-3 pt-2.5 pb-3">
                <Button size="sm" variant="ghost">
                  <Icon icon={EditIcon} />
                  Edit
                </Button>
                <Button size="sm" variant="primary" kbd="↵">Review</Button>
              </footer>
            </Card>
          </section>
        </Reveal>
      )}
    </div>
  )
}
