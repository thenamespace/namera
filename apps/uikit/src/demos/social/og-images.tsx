import { Logo } from "@namera-ai/ui/components/brand/logo"
import { Mark } from "@namera-ai/ui/components/brand/mark"
import { Icon } from "@namera-ai/ui/icons/icon"
import { ChevronRightIcon } from "@namera-ai/ui/icons/set"
import { Dithering, GrainGradient } from "@paper-design/shaders-react"
import { ArtBg, Foot, Headline, Kicker, Pill, Rule, TileStill } from "../../features/social/art.tsx"
import { Artboard } from "../../features/social/artboard.tsx"
import { CodeCard } from "../../features/social/code-card.tsx"
import { LiveShader, still } from "../../features/social/live-shader.tsx"
import { OgTemplate } from "../../features/social/og-template.tsx"
import { Section } from "../../features/social/section.tsx"
import { type SpecRow, SpecSheet } from "../../features/social/spec-sheet.tsx"

export const meta = {
  description: "1200 × 630 link cards for every surface that gets shared."
}

const W = 1200
const H = 630

const SPEC: ReadonlyArray<SpecRow> = [
  ["Size", "1200 × 630", "1.91 : 1, PNG"],
  ["Safe area", "1056 × 486", "72 px on every side"],
  ["Headline", "font-display 60 to 88, line height 1", "two lines at most, one italic word"],
  ["Meta", "font-mono 20, fg-3", "path or date, bottom left"],
  ["Object", "3D tile, 240 to 340 px", "right third, never under text"],
  ["Texture", "one shader, or grain at 12%", "faded to black behind text"]
]

const sub = "mt-[26px] max-w-[560px] font-sans text-[25px] leading-[1.4] tracking-[-0.01em] text-balance text-fg-2"

function Breadcrumb({ parts }: { readonly parts: ReadonlyArray<string> }) {
  return (
    <div className="flex items-center gap-1.5 font-mono text-[21px] leading-none text-fg-3">
      <Mark size={26} className="mr-1.5 text-fg-1" />
      {parts.map((part, i) => (
        <span
          key={part}
          className={i === parts.length - 1 ? "flex items-center gap-1.5 text-fg-1" : "flex items-center gap-1.5"}
        >
          <Icon icon={ChevronRightIcon} size={18} className="text-fg-4" />
          {part}
        </span>
      ))}
    </div>
  )
}

function HomeOg() {
  return (
    <ArtBg pool="20% 45%">
      {/* The tile's shade is opaque near-black: keep the dither out from under it. */}
      <LiveShader
        className="inset-y-0 right-0 w-[760px] opacity-90"
        style={{
          maskImage:
            "linear-gradient(90deg, transparent 0%, #000 45%), radial-gradient(circle at 511px 305px, transparent 245px, #000 340px)",
          maskComposite: "intersect"
        }}
      >
        <Dithering
          {...still}
          colorBack="#000000"
          colorFront="#34343a"
          shape="sphere"
          type="4x4"
          size={2}
          scale={0.78}
          frame={3200}
          offsetX={0.42}
          maxPixelCount={W * H * 2}
        />
      </LiveShader>
      <Logo size={34} title={null} className="absolute top-16 left-[72px]" />
      <div className="absolute top-[188px] left-[72px] w-[640px]">
        <Headline size={88}>
          Scoped keys for <em>every</em> agent.
        </Headline>
        <p className={sub}>Session keys with policies, on any Kernel smart account.</p>
      </div>
      <TileStill kind="key" size={330} className="absolute top-[140px] right-[84px]" />
      <Foot>
        <span>namera.ai</span>
        <span>pnpm add @namera-ai/sdk@rc</span>
      </Foot>
    </ArtBg>
  )
}

function DocsOg() {
  return (
    <ArtBg pool="18% 40%">
      <Rule vertical className="inset-y-0 left-[72px] opacity-60" />
      <div className="absolute top-16 left-[112px] w-[720px]">
        <Breadcrumb parts={["Docs", "Policies", "Spend"]} />
        <Headline size={80} className="mt-[92px]">
          Cap what an agent can <em>spend</em>.
        </Headline>
        <p className={sub}>
          <code className="font-mono text-[0.9em] text-fg-1">Policy.spend</code>{" "}
          limits one token per day, week or month.
        </p>
      </div>
      <TileStill kind="spend" size={260} className="absolute top-[190px] right-24" />
      <Foot className="left-[112px]">
        <span>namera.ai/docs/policies/spend</span>
        <span>Docs</span>
      </Foot>
    </ArtBg>
  )
}

function BlogOg() {
  return (
    <ArtBg pool="50% 0%">
      <LiveShader
        className="inset-x-0 top-0 h-[320px] opacity-85"
        style={{ maskImage: "linear-gradient(#000 30%, transparent 95%)" }}
      >
        <GrainGradient
          {...still}
          colorBack="#000000"
          colors={["#1b1b20", "#6c6f78", "#2c2c33"]}
          softness={0.8}
          intensity={0.35}
          noise={0.4}
          shape="wave"
          frame={1800}
          maxPixelCount={W * 320 * 2}
        />
      </LiveShader>
      <div className="absolute top-[150px] left-[72px] w-[1000px]">
        <Kicker className="flex gap-5">
          <span>Engineering</span>
          <span className="text-fg-4">Dec 4, 2026</span>
        </Kicker>
        <Headline size={78} className="mt-7">
          Why a grant is a <em>signed</em> token, not an API key.
        </Headline>
      </div>
      <div className="absolute bottom-11 left-[72px] flex items-center gap-3.5 font-sans text-[21px] leading-none text-fg-3">
        <span className="grid size-12 place-items-center rounded-full bg-ink-3 text-fg-1 shadow-[inset_0_0_0_1px_var(--line-2)]">
          <Mark size={22} />
        </span>
        <span className="text-fg-1">Namera team</span>
        <span className="ml-3">6 min read</span>
      </div>
      <Foot className="justify-end">
        <span>namera.ai/blog</span>
      </Foot>
    </ArtBg>
  )
}

const CHANGES = [
  ["Added", "Grant.revokeAll: the panic button"],
  ["Added", "GrantRequest: agents ask, owners sign"],
  ["Added", "Grant.renew rotates the session key"],
  ["Changed", "Policy.spend shares budgets by usageKey"]
] as const

function ChangelogOg() {
  return (
    <ArtBg pool="20% 60%">
      <div className="absolute top-16 left-[72px] flex flex-col items-start">
        <Kicker className="flex gap-5">
          <span>Changelog</span>
          <span className="text-fg-4">Dec 2026</span>
        </Kicker>
        <Headline size={118} className="mt-10">
          v2.0.0-<em>rc.2</em>
        </Headline>
        <Pill tone="warn" className="mt-7">Unaudited release candidate</Pill>
      </div>
      <ul className="absolute top-[118px] right-[72px] m-0 w-[470px] list-none p-0 font-sans text-[21px] leading-[1.3] tracking-[-0.01em] text-fg-1">
        {CHANGES.map(([kind, text]) => (
          <li key={text} className="grid gap-2 border-t border-line-2 py-[18px] last:border-b">
            <span
              className={`font-mono text-[14px] leading-none font-medium tracking-[0.08em] uppercase ${
                kind === "Added" ? "text-allow" : "text-active"
              }`}
            >
              {kind}
            </span>
            {text}
          </li>
        ))}
      </ul>
      <Foot>
        <span>namera.ai/changelog</span>
        <span>@namera-ai/sdk@2.0.0-rc.2</span>
      </Foot>
    </ArtBg>
  )
}

const SDK_SNIPPET = `const account = await Grant.toAccount(client, {
  grant: Grant.parse(token),
  signer: agentKey,
})

await account.sendTransaction({ to, data })`

function SdkOg() {
  return (
    <ArtBg pool="85% 20%">
      <div className="absolute top-16 left-[72px] w-[520px]">
        <Breadcrumb parts={["SDK", "Grant"]} />
        <Headline size={64} className="mt-20">
          Grant.<em>toAccount</em>
        </Headline>
        <p className={sub}>Turn a grant into a viem account your agent signs with.</p>
      </div>
      <CodeCard file="agent.ts" code={SDK_SNIPPET} fontSize={21} className="top-[150px] left-[560px] w-[600px]" />
      <Foot>
        <span>namera.ai/docs/sdk/grant</span>
        <span>Reference</span>
      </Foot>
    </ArtBg>
  )
}

export default function OgImagesDemo() {
  return (
    <div className="grid gap-20">
      <Artboard name="Homepage" file="namera-og-home" w={W} h={H} note="namera.ai">
        <HomeOg />
      </Artboard>

      <Section title="Surfaces" className="items-start gap-7 lg:grid-cols-2">
        <Artboard name="Docs page" file="namera-og-docs" w={W} h={H} note="Title and breadcrumb">
          <DocsOg />
        </Artboard>
        <Artboard name="Blog post" file="namera-og-blog" w={W} h={H} note="Date and read time">
          <BlogOg />
        </Artboard>
        <Artboard name="Changelog entry" file="namera-og-changelog" w={W} h={H} note="One per release">
          <ChangelogOg />
        </Artboard>
        <Artboard name="SDK reference" file="namera-og-sdk" w={W} h={H} note="Namera code theme">
          <SdkOg />
        </Artboard>
      </Section>

      <Section title="Dynamic template" note="Four fields change. Everything else is fixed.">
        <OgTemplate />
      </Section>

      <SpecSheet title="Namera OG image, 1200 × 630" rows={SPEC} />
    </div>
  )
}
