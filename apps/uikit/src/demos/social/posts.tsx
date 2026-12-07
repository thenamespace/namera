import { Logo } from "@namera-ai/ui/components/brand/logo"
import { Mark } from "@namera-ai/ui/components/brand/mark"
import { Dithering, GrainGradient } from "@paper-design/shaders-react"
import type { ReactNode } from "react"
import { ArtBg, Headline, Kicker, Pill, TileStill } from "../../features/social/art.tsx"
import { Artboard, Fit } from "../../features/social/artboard.tsx"
import { CodeCard } from "../../features/social/code-card.tsx"
import { LiveShader, still } from "../../features/social/live-shader.tsx"
import { RULE_COUNT, RULES, RuleSlide } from "../../features/social/rule-slide.tsx"
import { Section } from "../../features/social/section.tsx"
import { type SpecRow, SpecSheet } from "../../features/social/spec-sheet.tsx"
import { XPost } from "../../features/social/x-post.tsx"

export const meta = {
  description: "Post templates for X. One idea per image."
}

const SPEC: ReadonlyArray<SpecRow> = [
  ["Landscape", "1600 × 900", "16 : 9, single image posts"],
  ["Square", "1080 × 1080", "carousels, one rule per slide"],
  ["Portrait", "1080 × 1350", "thread covers, 4 : 5"],
  ["Margins", "96 px landscape, 88 px square", "X crops nothing at these ratios"],
  ["Headline", "font-display 104 to 150", "one italic word"],
  ["Counter", "font-mono 22, n / total", "top right on carousel slides"]
]

const sub = "m-0 mt-[30px] max-w-[760px] font-sans text-[32px] leading-[1.4] tracking-[-0.015em] text-balance text-fg-2"
const count = "font-mono text-[22px] leading-none text-fg-3 tabular-nums"

function LaunchCard() {
  return (
    <ArtBg pool="22% 30%">
      <LiveShader
        className="top-0 left-0 size-[900px] opacity-80"
        style={{ maskImage: "radial-gradient(70% 70% at 0% 100%, #000 10%, transparent 80%)" }}
      >
        <Dithering
          {...still}
          colorBack="#000000"
          colorFront="#26262c"
          shape="warp"
          type="4x4"
          size={2}
          scale={1.1}
          frame={4100}
          maxPixelCount={1600 * 900 * 1.5}
        />
      </LiveShader>
      <Logo size={44} title={null} className="absolute top-[92px] left-24" />
      <div className="absolute top-[250px] left-24 flex w-[820px] flex-col items-start">
        <Pill tone="warn">Unaudited release candidate</Pill>
        <Headline size={132} className="mt-9">
          Namera <em>v2</em> is here.
        </Headline>
        <p className={sub}>Session keys, policies and grants for agents on Kernel 3.3.</p>
      </div>
      <span className="absolute bottom-24 left-24 inline-flex h-16 items-center gap-3.5 rounded-2xl bg-ink-2 px-[26px] font-mono text-[25px] leading-none text-fg-1 shadow-[inset_0_0_0_1px_var(--line-2),inset_0_1px_0_rgb(255_255_255/0.07)]">
        <span className="text-fg-4">$</span>
        pnpm add @namera-ai/sdk@rc viem effect
      </span>
      <TileStill kind="mark" size={440} className="absolute top-[200px] right-[110px]" />
    </ArtBg>
  )
}

function SpotlightCard() {
  return (
    <ArtBg pool="80% 30%">
      <TileStill kind="revoke" size={460} className="absolute top-[190px] left-[120px]" />
      <div className="absolute top-[210px] left-[700px] w-[780px]">
        <Kicker className="flex gap-5">
          <span>Feature</span>
          <span className="text-fg-4">Grant.revokeAll</span>
        </Kicker>
        <Headline size={120} className="mt-8">
          Revoke <em>every</em> session at once.
        </Headline>
        <p className={sub}>One owner operation removes every session the account enabled, grants at hand or not.</p>
      </div>
    </ArtBg>
  )
}

const CHANGES = [
  ["Added", "Grant.revokeAll", "the panic button for a compromised agent"],
  ["Added", "GrantRequest", "agents ask, owners sign: nmrq1_ links and QR codes"],
  ["Added", "Grant.renew", "a new session key in one owner operation"],
  ["Changed", "Policy.spend", "budgets shared across sessions by usageKey"]
] as const

function ChangelogCard() {
  return (
    <ArtBg pool="15% 20%">
      <div className="absolute top-24 left-24">
        <Kicker>Changelog</Kicker>
        <Headline size={150} className="mt-7">
          2.0.0-<em>rc.2</em>
        </Headline>
      </div>
      <ul className="absolute inset-x-24 bottom-24 m-0 list-none p-0">
        {CHANGES.map(([kind, name, text]) => (
          <li
            key={name}
            className="grid grid-cols-[170px_330px_minmax(0,1fr)] items-baseline gap-6 border-t border-line-2 py-[22px] font-sans text-[28px] leading-[1.3] tracking-[-0.01em] text-fg-2"
          >
            <span
              className={`font-mono text-[18px] leading-none font-medium tracking-[0.08em] uppercase ${
                kind === "Added" ? "text-allow" : "text-active"
              }`}
            >
              {kind}
            </span>
            <code className="font-mono text-[27px] text-fg-1">{name}</code>
            <span>{text}</span>
          </li>
        ))}
      </ul>
    </ArtBg>
  )
}

const CHAINS = ["Base", "Sepolia", "Base Sepolia", "Arbitrum Sepolia", "OP Sepolia"]

function Stat({ value, unit }: { readonly value: ReactNode; readonly unit: string }) {
  return (
    <div className="grid justify-items-center gap-1.5">
      <Headline size={330} className="px-[0.04em] leading-[0.9] tracking-[-0.03em]">{value}</Headline>
      <span className="font-sans text-[34px] leading-none tracking-[-0.02em] text-fg-2">{unit}</span>
    </div>
  )
}

function StatCard() {
  return (
    <ArtBg pool="50% 0%">
      <LiveShader
        className="inset-0 opacity-50"
        style={{ maskImage: "radial-gradient(50% 60% at 50% 45%, #000 0%, transparent 100%)" }}
      >
        <GrainGradient
          {...still}
          colorBack="#000000"
          colors={["#1a1a1f", "#4a4d55", "#202026"]}
          softness={0.9}
          intensity={0.25}
          noise={0.5}
          shape="sphere"
          frame={1200}
          maxPixelCount={1600 * 900 * 1.5}
        />
      </LiveShader>
      <div className="absolute inset-x-0 top-[190px] flex items-center justify-center gap-[110px]">
        <Stat value="5" unit="chains" />
        <span className="h-[300px] w-px bg-[linear-gradient(transparent,var(--line-3),transparent)]" />
        <Stat value={<em>1</em>} unit="signature" />
      </div>
      <p className="absolute inset-x-0 bottom-24 m-0 flex justify-center gap-12 font-mono text-[23px] leading-none text-fg-3">
        {CHAINS.map((chain) => <span key={chain}>{chain}</span>)}
      </p>
      <Mark size={40} className="absolute top-[92px] left-24 text-fg-3" />
      <Kicker className="absolute top-[100px] right-24 text-[20px]">Multichain grants</Kicker>
    </ArtBg>
  )
}

const SNIPPET = `const session = Session.from({
  signer: SessionKey.ecdsa(agent),
  validUntil: Session.expiresIn({ days: 7 }),
  policies: [
    Policy.spend({ token: USDC, amount: 200_000000n, period: "day" }),
    Policy.rateLimit({ count: 20, period: "hour" }),
    Policy.gas({ maxCost: parseEther("0.01"), period: "day" }),
  ],
})`

function CodeCardPost() {
  return (
    <ArtBg pool="85% 85%">
      <Headline size={96} className="absolute top-24 left-24 w-[1300px]">
        Deny by default. Allow <em>exactly</em> this.
      </Headline>
      <CodeCard file="session.ts" code={SNIPPET} fontSize={28} className="inset-x-24 top-[300px]" />
    </ArtBg>
  )
}

function QuoteCard() {
  return (
    <ArtBg pool="50% 40%">
      <Headline size={360} className="absolute top-[30px] left-[92px] opacity-50">“</Headline>
      <Headline size={128} className="absolute top-[230px] left-[200px] w-[1200px]">
        An agent should hold a key, <em>never</em> the vault.
      </Headline>
      <div className="absolute bottom-[110px] left-[200px] flex items-center gap-[22px]">
        <span className="h-px w-16 bg-line-3" />
        <Logo size={34} title={null} />
      </div>
    </ArtBg>
  )
}

const STEPS = ["Create a session", "Sign a grant", "Hand the token to the agent", "Revoke when done"]

function ThreadCover() {
  return (
    <ArtBg pool="50% 100%">
      <LiveShader
        className="inset-x-0 bottom-0 h-[520px] opacity-85"
        style={{ maskImage: "linear-gradient(transparent, #000 75%)" }}
      >
        <Dithering
          {...still}
          colorBack="#000000"
          colorFront="#26262b"
          shape="simplex"
          type="8x8"
          size={2}
          scale={0.7}
          frame={800}
          maxPixelCount={1080 * 1350}
        />
      </LiveShader>
      <div className="absolute inset-x-[88px] top-[88px] flex items-center justify-between">
        <Logo size={34} title={null} />
        <span className={`flex gap-4 ${count}`}>
          <span>Thread</span>
          <span>1 / 6</span>
        </span>
      </div>
      <Headline size={112} className="absolute top-[220px] left-[88px] w-[860px]">
        How session keys <em>actually</em> work.
      </Headline>
      <ol className="absolute top-[640px] left-[88px] m-0 w-[520px] list-none p-0">
        {STEPS.map((step, i) => (
          <li
            key={step}
            className="flex items-baseline gap-[22px] border-t border-line-2 py-6 font-sans text-[30px] leading-[1.2] tracking-[-0.015em] text-fg-1 last:border-b"
          >
            <span className="font-mono text-[20px] leading-none text-fg-3 tabular-nums">0{i + 1}</span>
            {step}
          </li>
        ))}
      </ol>
      <TileStill kind="key" size={300} className="absolute top-[620px] right-[88px]" />
    </ArtBg>
  )
}

function PortraitSpotlight() {
  return (
    <ArtBg pool="50% 0%">
      <div className="absolute inset-x-[88px] top-[88px] flex items-center justify-between">
        <Kicker className="flex gap-5">
          <span>Feature</span>
          <span className="text-fg-4">Passkeys</span>
        </Kicker>
        <span className={count}>namera.ai/docs</span>
      </div>
      <TileStill kind="passkey" size={500} className="absolute top-[210px] left-[290px]" />
      <Headline size={104} className="absolute inset-x-[88px] top-[820px] text-center">
        A passkey can <em>own</em> the account.
      </Headline>
      <p className="absolute inset-x-[88px] top-[1080px] m-0 text-center font-sans text-[30px] leading-[1.4] tracking-[-0.015em] text-fg-2">
        Face ID signs the grant. No seed phrase to leak.
      </p>
    </ArtBg>
  )
}

const LANDSCAPE = [
  ["Feature spotlight", "namera-post-spotlight", SpotlightCard],
  ["Changelog", "namera-post-changelog", ChangelogCard],
  ["Stat", "namera-post-stat", StatCard],
  ["Code snippet", "namera-post-code", CodeCardPost],
  ["Quote", "namera-post-quote", QuoteCard]
] as const

export default function PostsDemo() {
  return (
    <div className="grid gap-20">
      <Artboard name="Launch announcement" file="namera-post-launch" w={1600} h={900} note="3D mark tile">
        <LaunchCard />
      </Artboard>

      <Section title="1600 × 900" className="items-start gap-7 lg:grid-cols-2">
        {LANDSCAPE.map(([name, file, Card]) => (
          <Artboard key={file} name={name} file={file} w={1600} h={900}>
            <Card />
          </Artboard>
        ))}
      </Section>

      <Section
        title="Rule carousel"
        note="One rule per slide: the wrong way on the left, the right way on the right."
        className="items-start gap-7 lg:grid-cols-2"
      >
        {RULES.map((rule, i) => (
          <Artboard
            key={rule.sub}
            name={`Rule ${i + 1} of ${RULE_COUNT}`}
            file={`namera-post-rule-${i + 1}`}
            w={1080}
            h={1080}
          >
            <RuleSlide rule={rule} n={i + 1} />
          </Artboard>
        ))}
      </Section>

      <Section title="1080 × 1350" className="items-start gap-7 lg:grid-cols-2">
        <Artboard name="Thread cover" file="namera-post-thread-cover" w={1080} h={1350}>
          <ThreadCover />
        </Artboard>
        <Artboard name="Portrait spotlight" file="namera-post-passkeys" w={1080} h={1350}>
          <PortraitSpotlight />
        </Artboard>
      </Section>

      <Section title="In the timeline">
        <div className="max-w-[600px] overflow-hidden rounded-2xl bg-ink-0 shadow-[0_0_0_0.75px_var(--line-2)]">
          <XPost
            time="2h"
            text="Namera v2 is in release candidate. Session keys, policies and grants for agents on Kernel 3.3. Unaudited: try it on testnets first."
          >
            <Fit w={1600} h={900}>
              <LaunchCard />
            </Fit>
          </XPost>
          <XPost time="5h" text="Rule 1: an agent never gets the key that owns the account.">
            <div className="grid grid-cols-2 gap-0.5">
              {RULES.map((rule, i) => (
                <Fit key={rule.sub} w={1080} h={1080}>
                  <RuleSlide rule={rule} n={i + 1} />
                </Fit>
              ))}
            </div>
          </XPost>
        </div>
      </Section>

      <SpecSheet title="Namera post templates" rows={SPEC} />
    </div>
  )
}
