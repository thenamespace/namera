import { MagicMove } from "@namera-ai/ui/code/magic-move"
import { Badge } from "@namera-ai/ui/components/ui/badge"
import { Button } from "@namera-ai/ui/components/ui/button"
import { Menu, MenuContent, MenuItem, MenuItemIcon, MenuSeparator, MenuTrigger } from "@namera-ai/ui/components/ui/menu"
import { Skeleton } from "@namera-ai/ui/components/ui/skeleton"
import { useReducedMotion } from "@namera-ai/ui/hooks/use-reduced-motion"
import { Icon } from "@namera-ai/ui/icons/icon"
import { ChevronDownIcon, CopyIcon, KeyIcon, PolicyIcon, RefreshIcon, RevokeIcon } from "@namera-ai/ui/icons/set"
import { NumberTicker } from "@namera-ai/ui/motion/number-ticker"
import { RevealGroup, RevealItem } from "@namera-ai/ui/motion/reveal"
import { Sweep, type SweepHandle } from "@namera-ai/ui/motion/sweep"
import { TextMorph } from "@namera-ai/ui/motion/text-morph"
import { type ReactNode, useEffect, useRef, useState } from "react"
import { Preview } from "../../features/docs/preview.tsx"
import { EasePlot } from "../../features/foundations/ease-plot.tsx"
import { MotionRules } from "../../features/foundations/motion-rules.tsx"

export const meta = {
  description: "Six named curves, five durations, and a short list of things that never move."
}

// The --ease-* tokens, as theme.css defines them.
const eases = [
  { name: "glide", utility: "ease-glide", use: "Enters and most transitions", value: "cubic-bezier(0.22, 1, 0.36, 1)" },
  { name: "swift", utility: "ease-swift", use: "Sheets and drawers", value: "cubic-bezier(0.32, 0.72, 0, 1)" },
  { name: "press", utility: "ease-press", use: "The press-in half of a press", value: "cubic-bezier(0.3, 0, 0.5, 1)" },
  {
    name: "exit",
    utility: "ease-exit",
    use: "Exits: leaves fast, no landing",
    value: "cubic-bezier(0.55, 0, 1, 0.45)"
  },
  {
    name: "settle",
    utility: "ease-settle",
    use: "Things that arrive, a small overshoot",
    value:
      "linear(0, 0.0118, 0.0459 2.6%, 0.1689 5.6%, 0.5383 12.7%, 0.6889 16.3%, 0.8101 20%, 0.8949 23.6%, 0.9542 27.3%, 0.9927 31.1%, 1.0168 35.4%, 1.0279 40.4%, 1.0281 45.5%, 1.0099 59.1%, 0.9996 74.3%, 1)"
  },
  {
    name: "spring",
    utility: "ease-spring",
    use: "The release after a press",
    value:
      "linear(0, 0.0085, 0.0333 2.3%, 0.1345 4.9%, 0.4413 11.3%, 0.6713 16.3%, 0.8538 21.5%, 0.9802 26.6%, 1.0577 31.6%, 1.0857 35.4%, 1.0956 39.6%, 1.0873 44.6%, 1.0617 50%, 1.0137 60.9%, 0.995 70.4%, 0.9926 79.8%, 1)"
  }
] as const

const durations = [
  ["--duration-instant", 100, "duration-(--duration-instant)"],
  ["--duration-fast", 160, "duration-(--duration-fast)"],
  ["--duration-base", 240, "duration-(--duration-base)"],
  ["--duration-slow", 420, "duration-(--duration-slow)"],
  ["--duration-enter", 700, "duration-(--duration-enter)"]
] as const

const feed = [
  ["allow", "Transfer 120 USDC", "0x7a3f…c91e", "now"],
  ["allow", "Swap 0.4 ETH for USDC", "Uniswap v3", "2m"],
  ["deny", "Transfer 80 USDC", "over daily limit", "6m"],
  ["allow", "Approve USDC", "0x1b9e…44a0", "14m"],
  ["active", "Session created", "trading-agent", "1h"]
] as const

const dots = { allow: "bg-allow", deny: "bg-deny", active: "bg-active" } as const

const session = `const session = Session.from({
  signer: SessionKey.ecdsa(agent),`
const steps = [
  { label: "Signer", code: `${session}\n})` },
  { label: "Window", code: `${session}\n  validUntil: Session.expiresIn({ days: 7 }),\n})` },
  {
    label: "Policies",
    code: `${session}
  validUntil: Session.expiresIn({ days: 7 }),
  policies: [
    Policy.spend({ token: USDC, amount: parseUnits("500", 6), period: "day" }),
    Policy.rateLimit({ count: 20, period: "hour" }),
    Policy.gas({ maxCost: parseEther("0.01"), period: "day" })
  ]
})`
  }
]

const grantSample = { name: "research-agent", spend: "42.18 / 100 USDC", expires: "2d 4h", chain: "Base" }

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function Stage(
  { label, children, action }: { readonly label: string; readonly children: ReactNode; readonly action?: ReactNode }
) {
  return (
    <figure className="m-0 grid min-w-0 grid-rows-[auto_1fr] overflow-hidden rounded-[20px] bg-ink-1 shadow-hairline">
      <figcaption className="flex min-h-12 items-center justify-between gap-3 border-b border-line-1 px-4 py-2">
        <span className="font-mono text-[11px] text-fg-3">{label}</span>
        {action}
      </figcaption>
      <div className="grid min-h-56 place-items-center p-6">{children}</div>
    </figure>
  )
}

/** Toggles every `ms` while on screen, unless motion is reduced. */
function useLoop(ms: number) {
  const reduced = useReducedMotion()
  const [on, setOn] = useState(false)
  useEffect(() => {
    if (reduced) return
    const id = setInterval(() => setOn((value) => !value), ms)
    return () => clearInterval(id)
  }, [ms, reduced])
  return on
}

function MorphDemo() {
  const [state, setState] = useState<"idle" | "signing" | "done">("idle")
  const [spent, setSpent] = useState(1284.5)
  const reduced = useReducedMotion()
  useEffect(() => {
    if (reduced) return
    const id = setInterval(() => setSpent((value) => value + Math.round(Math.random() * 4000) / 100), 1600)
    return () => clearInterval(id)
  }, [reduced])
  const press = async () => {
    if (state === "done") return setState("idle")
    setState("signing")
    await wait(1400)
    setState("done")
  }
  return (
    <div className="grid justify-items-center gap-6">
      <Button variant="primary" onClick={() => void press()}>
        <Icon icon={KeyIcon} />
        <TextMorph>{state === "idle" ? "Grant access" : state === "signing" ? "Signing…" : "Granted"}</TextMorph>
      </Button>
      <div className="grid justify-items-center gap-1">
        <span className="font-mono text-label text-fg-3 uppercase">Spent today</span>
        <NumberTicker value={spent} decimals={2} locale="en-US" className="font-sans text-[34px] text-fg-1" />
      </div>
    </div>
  )
}

function SkeletonDemo({ grant }: { readonly grant: typeof grantSample | null }) {
  return (
    <div className="surface-card w-full max-w-[300px] rounded-2xl p-4">
      <Skeleton data={grant} sample={grantSample} label="Loading session">
        {(loaded) => (
          <div className="grid gap-2.5">
            <div className="flex items-center gap-2.5">
              <span className="control grid size-8 place-items-center rounded-lg text-fg-1">
                <Icon icon={KeyIcon} size={15} />
              </span>
              <span className="font-sans text-sm font-medium text-fg-1">{loaded.name}</span>
              <Badge tone="active" dot size="sm" className="ml-auto">Active</Badge>
            </div>
            {[["Spend", loaded.spend], ["Expires", loaded.expires], ["Chain", loaded.chain]].map(([label, value]) => (
              <div key={label} className="flex items-baseline justify-between">
                <span className="font-mono text-label text-fg-3 uppercase">{label}</span>
                <span className="text-[13px] text-fg-1 tabular-nums">{value}</span>
              </div>
            ))}
          </div>
        )}
      </Skeleton>
    </div>
  )
}

function MilestoneDemo() {
  const sweep = useRef<SweepHandle>(null)
  const [done, setDone] = useState(false)
  const run = () => {
    if (done) return setDone(false)
    sweep.current?.play({ change: () => setDone(true) })
  }
  return (
    <Stage
      label="Sweep, for a first and only once"
      action={
        <Button size="sm" variant={done ? "secondary" : "primary"} onClick={run}>
          {done ? "Reset" : "Create grant"}
        </Button>
      }
    >
      <div className="w-full max-w-sm overflow-hidden rounded-2xl">
        <Sweep ref={sweep} direction="btt" style={{ height: 160 }}>
          <div className="surface-card grid h-full content-center gap-2 rounded-2xl px-6">
            {done
              ? (
                <>
                  <Badge tone="allow" dot className="justify-self-start">Grant created</Badge>
                  <span className="font-mono text-[15px] text-fg-1">nmr1_q8x2…f7kd</span>
                  <span className="text-[13px] text-fg-3">trading-agent, 500 USDC a day for 7 days</span>
                </>
              )
              : (
                <>
                  <span className="font-mono text-label text-fg-3 uppercase">First grant</span>
                  <span className="font-sans text-title text-fg-1">trading-agent</span>
                  <span className="text-[13px] text-fg-3">Ready to sign with your passkey</span>
                </>
              )}
          </div>
        </Sweep>
      </div>
    </Stage>
  )
}

export default function MotionDemo() {
  const arrived = useLoop(1600)
  const [play, setPlay] = useState(false)
  const [run, setRun] = useState(0)
  const [grant, setGrant] = useState<typeof grantSample | null>(null)
  useEffect(() => {
    if (grant !== null) return
    const id = setTimeout(() => setGrant(grantSample), 1600)
    return () => clearTimeout(id)
  }, [grant])

  return (
    <div className="grid gap-20">
      <Preview label="Easing" className="grid items-stretch grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {eases.map((curve) => <EasePlot key={curve.name} arrived={arrived} {...curve} />)}
      </Preview>

      <Preview label="Duration" className="flex-col items-stretch">
        <Stage
          label="On ease-glide; every token drops to 0ms under reduced motion"
          action={<Button size="sm" onClick={() => setPlay((value) => !value)}>Play</Button>}
        >
          <div className="grid w-full gap-4">
            {durations.map(([token, ms, utility]) => (
              <div key={token} className="grid grid-cols-[minmax(0,150px)_1fr_40px] items-center gap-4">
                <span className="truncate font-mono text-[11.5px] text-fg-1">{token}</span>
                <span className="relative h-2.5 rounded-full bg-ink-3">
                  {/* The span is the track less the knob, so moving it by its own width lands the knob at the end. */}
                  <span
                    className={`absolute inset-y-0 left-0 right-2.5 transition-transform ease-glide ${utility}`}
                    style={{ transform: play ? "translateX(100%)" : "none" }}
                  >
                    <i className="absolute top-0 left-0 size-2.5 rounded-full bg-fg-1" />
                  </span>
                </span>
                <span className="text-right font-mono text-[11.5px] text-fg-3 tabular-nums">{ms}</span>
              </div>
            ))}
          </div>
        </Stage>
      </Preview>

      <Preview label="Interaction" className="grid items-stretch gap-3 md:grid-cols-2">
        <Stage label="Press: 0.97 in 75ms, release on ease-spring">
          <Button variant="primary" size="lg">
            <Icon icon={KeyIcon} />
            Hold to feel the press
          </Button>
        </Stage>
        <Stage label="Menu: from 96% on ease-spring, out on ease-exit">
          <Menu>
            <MenuTrigger render={<Button />}>
              Session <Icon icon={ChevronDownIcon} />
            </MenuTrigger>
            <MenuContent>
              <MenuItem value="copy">
                <MenuItemIcon>
                  <Icon icon={CopyIcon} />
                </MenuItemIcon>
                Copy grant token
              </MenuItem>
              <MenuItem value="policies">
                <MenuItemIcon>
                  <Icon icon={PolicyIcon} />
                </MenuItemIcon>
                View policies
              </MenuItem>
              <MenuSeparator />
              <MenuItem value="revoke" destructive>
                <MenuItemIcon>
                  <Icon icon={RevokeIcon} />
                </MenuItemIcon>
                Revoke…
              </MenuItem>
            </MenuContent>
          </Menu>
        </Stage>
        <Stage label="TextMorph and NumberTicker">
          <MorphDemo />
        </Stage>
        <Stage
          label="Skeleton to content"
          action={<Button size="sm" variant="ghost" onClick={() => setGrant(null)}>Reload</Button>}
        >
          <SkeletonDemo grant={grant} />
        </Stage>
        <div className="md:col-span-2">
          <Stage
            label="RevealGroup, 60ms step"
            action={
              <Button size="sm" variant="ghost" onClick={() => setRun((value) => value + 1)}>
                <Icon icon={RefreshIcon} />
                Replay
              </Button>
            }
          >
            <RevealGroup key={run} className="grid w-full max-w-md gap-1.5">
              {feed.map(([tone, what, detail, when]) => (
                <RevealItem
                  key={what}
                  className="flex items-center gap-3 rounded-xl bg-ink-0 px-3.5 py-2.5 text-[13px] shadow-hairline"
                >
                  <span className={`size-1.5 shrink-0 rounded-full ${dots[tone]}`} />
                  <span className="text-fg-1">{what}</span>
                  <span className="truncate text-fg-3">{detail}</span>
                  <span className="ml-auto text-fg-4 tabular-nums">{when}</span>
                </RevealItem>
              ))}
            </RevealGroup>
          </Stage>
        </div>
      </Preview>

      <Preview label="Code that moves" className="flex-col items-stretch">
        <MagicMove title="session.ts" steps={steps} />
      </Preview>

      <Preview label="Milestones" className="flex-col items-stretch">
        <MilestoneDemo />
      </Preview>

      <MotionRules />
    </div>
  )
}
