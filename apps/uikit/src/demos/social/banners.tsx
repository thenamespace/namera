import { Logo } from "@namera-ai/ui/components/brand/logo"
import { Button } from "@namera-ai/ui/components/ui/button"
import { Icon } from "@namera-ai/ui/icons/icon"
import { CalendarIcon, LinkIcon } from "@namera-ai/ui/icons/set"
import { Dithering, GrainGradient } from "@paper-design/shaders-react"
import { type CSSProperties, useState } from "react"
import { ArtBg, Headline, LitMark, Rule, type TileKind, TileStill } from "../../features/social/art.tsx"
import { Artboard, Fit } from "../../features/social/artboard.tsx"
import { LiveShader, still } from "../../features/social/live-shader.tsx"
import { Section } from "../../features/social/section.tsx"
import { type SpecRow, SpecSheet } from "../../features/social/spec-sheet.tsx"
import { Zone, ZoneSwitch } from "../../features/social/zones.tsx"

export const meta = {
  description: "Headers sit behind avatars and buttons. Keep the words where nothing covers them."
}

const SPEC: ReadonlyArray<SpecRow> = [
  ["X header", "1500 × 500", "the avatar covers the bottom left 380 × 170"],
  ["GitHub social preview", "1280 × 640", "keep a 40 px border clear"],
  ["README header", "1280 × 320", "shown 830 px wide on github.com"],
  ["LinkedIn banner", "1584 × 396", "the logo covers the bottom left 260 × 140"],
  ["YouTube channel art", "2560 × 1440", "text inside the 1546 × 423 centre"],
  ["Tiles", "on pure black only", "the 3D shade reads as a box on texture"]
]

function Tiles(
  { kinds, size, gap, style }: {
    readonly kinds: ReadonlyArray<TileKind>
    readonly size: number
    readonly gap: number
    readonly style: CSSProperties
  }
) {
  return (
    <div className="absolute flex" style={{ gap, ...style }}>
      {kinds.map((kind) => <TileStill key={kind} kind={kind} size={size} />)}
    </div>
  )
}

function XHeader() {
  return (
    <ArtBg pool="18% 30%">
      <LiveShader
        className="bottom-0 left-0 h-[360px] w-[820px]"
        style={{ maskImage: "radial-gradient(80% 90% at 20% 100%, #000 20%, transparent 75%)" }}
      >
        <Dithering
          {...still}
          colorBack="#000000"
          colorFront="#2c2c32"
          shape="wave"
          type="4x4"
          size={2}
          scale={1.4}
          frame={2600}
          maxPixelCount={1500 * 500 * 2}
        />
      </LiveShader>
      <Rule className="inset-x-0 top-24" />
      <Rule className="inset-x-0 bottom-24" />
      <Headline size={96} className="absolute top-[118px] left-20 w-[660px]">
        Scoped keys for <em>every</em> agent.
      </Headline>
      <Tiles kinds={["key", "policy", "revoke"]} size={176} gap={10} style={{ right: 56, top: 162 }} />
    </ArtBg>
  )
}

/** The header on a profile, 600 px wide: X sizes the avatar to the column, 134 px at 600, half over the header. */
function XProfileMock() {
  return (
    <div className="@container w-full max-w-[600px] overflow-hidden rounded-2xl bg-ink-0 shadow-[0_0_0_0.75px_var(--line-2)]">
      <Fit w={1500} h={500}>
        <XHeader />
      </Fit>
      <div className="relative px-4 pt-3 pb-[18px] font-sans">
        <div className="flex min-h-[11.4cqw] items-start justify-end">
          <span className="absolute top-[-11.17cqw] left-4 size-[22.33cqw] rounded-full bg-ink-0 p-[0.67cqw]">
            <span className="grid size-full place-items-center rounded-full bg-[radial-gradient(70%_55%_at_50%_0%,rgb(255_255_255/0.08),transparent_70%),#000] shadow-[inset_0_0_0_0.75px_var(--line-2)] [&>svg]:h-auto [&>svg]:w-[63%]">
              <LitMark size={84} />
            </span>
          </span>
          <Button size="sm" variant="primary">Follow</Button>
        </div>
        <p className="m-0 mt-1 text-[20px] leading-[1.2] font-bold tracking-[-0.01em] text-fg-1">Namera</p>
        <p className="m-0 mt-0.5 text-[15px] text-fg-3">@namera_ai</p>
        <p className="m-0 mt-3 text-[15px] leading-[1.4] text-pretty text-fg-1">
          Scoped, revocable session keys for AI agents. v2 is an unaudited release candidate.
        </p>
        <p className="m-0 mt-3 flex flex-wrap gap-4 text-[14px] text-fg-3">
          <span className="inline-flex items-center gap-1">
            <Icon icon={LinkIcon} size={15} />
            namera.ai
          </span>
          <span className="inline-flex items-center gap-1">
            <Icon icon={CalendarIcon} size={15} />
            SDK 2.0.0-rc.2
          </span>
        </p>
      </div>
    </div>
  )
}

function GitHubPreview() {
  return (
    <ArtBg pool="22% 35%">
      <LiveShader
        className="inset-x-0 bottom-0 h-[300px] opacity-75"
        style={{
          maskImage:
            "linear-gradient(transparent, #000 85%), linear-gradient(90deg, transparent 30%, #000 55%, transparent 85%)",
          maskComposite: "intersect"
        }}
      >
        <Dithering
          {...still}
          colorBack="#000000"
          colorFront="#222227"
          shape="ripple"
          type="8x8"
          size={2}
          scale={0.8}
          frame={5200}
          offsetX={-0.3}
          maxPixelCount={1280 * 640 * 2}
        />
      </LiveShader>
      <Logo size={38} title={null} className="absolute top-20 left-20" />
      <Headline size={84} className="absolute top-[168px] left-20 w-[700px]">
        Session keys, <em>scoped</em> to the task.
      </Headline>
      <span className="absolute top-[404px] left-20 inline-flex h-[52px] items-center rounded-[14px] bg-ink-2 px-5 font-mono text-[20px] leading-none text-fg-1 shadow-[inset_0_0_0_1px_var(--line-2),inset_0_1px_0_rgb(255_255_255/0.07)]">
        pnpm add @namera-ai/sdk@rc viem effect
      </span>
      <Tiles kinds={["policy", "spend"]} size={200} gap={16} style={{ right: 80, top: 120 }} />
      <span className="absolute bottom-[76px] left-20 flex gap-6 font-mono text-[18px] leading-none text-fg-3">
        <span>thenamespace/namera</span>
        <span>Apache-2.0</span>
      </span>
    </ArtBg>
  )
}

function ReadmeHeader() {
  return (
    <ArtBg pool="15% 50%">
      <Rule className="inset-x-0 top-10" />
      <Rule className="inset-x-0 bottom-10" />
      <div className="absolute top-[84px] left-16">
        <Logo size={32} title={null} />
        <Headline size={62} className="mt-[26px]">
          Keys, <em>scoped</em>.
        </Headline>
      </div>
      <Tiles kinds={["key", "policy", "spend", "revoke"]} size={150} gap={6} style={{ right: 64, top: 85 }} />
    </ArtBg>
  )
}

const BADGES = [
  ["npm", "2.0.0-rc.2", "bg-allow/45"],
  ["license", "Apache-2.0", "bg-allow/45"],
  ["audit", "none yet", "bg-warn/45"]
] as const

function ReadmeMock() {
  return (
    <div className="overflow-hidden rounded-xl bg-ink-0 shadow-[0_0_0_0.75px_var(--line-2)]">
      <div className="flex h-[42px] items-center border-b border-line-1 px-4 font-mono text-[13px] text-fg-1">
        README.md
      </div>
      <div className="grid gap-3.5 p-4">
        <Fit w={1280} h={320} className="rounded-md">
          <ReadmeHeader />
        </Fit>
        <div className="flex flex-wrap gap-1.5">
          {BADGES.map(([label, value, tone]) => (
            <span
              key={label}
              className="inline-flex overflow-hidden rounded bg-ink-5 pl-1.5 text-[11px] leading-5 font-medium text-fg-1"
            >
              {label}
              <b className={`ml-1.5 px-1.5 font-medium ${tone}`}>{value}</b>
            </span>
          ))}
        </div>
        <p className="m-0 text-[14px] leading-normal text-fg-2">
          Scoped, revocable session keys for AI agents on Kernel smart accounts.
        </p>
      </div>
    </div>
  )
}

function LinkedInBanner() {
  return (
    <ArtBg pool="30% 40%">
      <Rule className="inset-x-0 top-[70px]" />
      <Headline size={76} className="absolute top-[120px] left-[330px] w-[760px]">
        Give agents a key, <em>not</em> the vault.
      </Headline>
      <span className="absolute bottom-14 left-[330px] font-mono text-[18px] leading-none text-fg-3">namera.ai</span>
      <Tiles kinds={["account", "agent"]} size={170} gap={14} style={{ right: 64, top: 112 }} />
    </ArtBg>
  )
}

function YouTubeArt() {
  return (
    <ArtBg pool="50% 50%">
      <LiveShader
        className="inset-0 opacity-50"
        style={{ maskImage: "radial-gradient(60% 50% at 50% 50%, transparent 30%, #000 90%)" }}
      >
        <GrainGradient
          {...still}
          colorBack="#000000"
          colors={["#0e0e11", "#3a3c42", "#16161a"]}
          softness={0.85}
          intensity={0.3}
          noise={0.45}
          shape="ripple"
          frame={900}
          maxPixelCount={2560 * 1440}
        />
      </LiveShader>
      <div className="absolute top-[508px] left-[507px] flex h-[423px] w-[1546px] flex-col items-center justify-center text-center">
        <Logo size={64} title={null} />
        <Headline size={150} className="mt-[30px]">
          Keys, <em>scoped</em>.
        </Headline>
      </div>
    </ArtBg>
  )
}

export default function BannersDemo() {
  const [zonesX, setZonesX] = useState(true)
  const [zonesGh, setZonesGh] = useState(false)
  const [zonesLi, setZonesLi] = useState(true)
  const [zonesYt, setZonesYt] = useState(true)
  return (
    <div className="grid gap-20">
      <Section title="X header" note="Toggle the zones the avatar and phone crops take.">
        <ZoneSwitch show={zonesX} onChange={setZonesX} />
        <Artboard
          name="X header"
          file="namera-x-header"
          w={1500}
          h={500}
          overlay={
            <>
              <Zone w={1500} h={500} x={0} y={56} zw={1500} zh={388} label="Visible on phones" show={zonesX} />
              <Zone w={1500} h={500} x={40} y={333} zw={335} zh={335} label="Avatar" tone="deny" round show={zonesX} />
            </>
          }
        >
          <XHeader />
        </Artboard>
        <div className="grid justify-items-start gap-2.5">
          <XProfileMock />
          <p className="m-0 text-[13px] text-fg-3">As it sits on x.com/namera_ai at 600 px.</p>
        </div>
      </Section>

      <Section title="GitHub">
        <ZoneSwitch show={zonesGh} onChange={setZonesGh} />
        <Artboard
          name="Social preview"
          file="namera-github-social-preview"
          w={1280}
          h={640}
          note="Settings, Social preview"
          overlay={<Zone w={1280} h={640} x={40} y={40} zw={1200} zh={560} label="Safe 1200 × 560" show={zonesGh} />}
        >
          <GitHubPreview />
        </Artboard>
        <div className="grid items-start gap-7 lg:grid-cols-2">
          <Artboard name="README header" file="namera-readme-header" w={1280} h={320} note="docs/header.png">
            <ReadmeHeader />
          </Artboard>
          <ReadmeMock />
        </div>
      </Section>

      <Section title="LinkedIn">
        <ZoneSwitch show={zonesLi} onChange={setZonesLi} />
        <Artboard
          name="Company banner"
          file="namera-linkedin-banner"
          w={1584}
          h={396}
          overlay={<Zone w={1584} h={396} x={24} y={256} zw={260} zh={140} label="Logo" tone="deny" show={zonesLi} />}
        >
          <LinkedInBanner />
        </Artboard>
      </Section>

      <Section title="YouTube" note="Optional. TVs show all of it, phones only the centre band.">
        <ZoneSwitch show={zonesYt} onChange={setZonesYt} />
        <Artboard
          name="Channel art"
          file="namera-youtube-channel-art"
          w={2560}
          h={1440}
          max={760}
          overlay={
            <>
              <Zone w={2560} h={1440} x={0} y={508} zw={2560} zh={423} label="Desktop 2560 × 423" show={zonesYt} />
              <Zone
                w={2560}
                h={1440}
                x={507}
                y={508}
                zw={1546}
                zh={423}
                label="All devices 1546 × 423"
                tone="deny"
                show={zonesYt}
              />
            </>
          }
        >
          <YouTubeArt />
        </Artboard>
      </Section>

      <SpecSheet title="Namera banners" rows={SPEC} />
    </div>
  )
}
