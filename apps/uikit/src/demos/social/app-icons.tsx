import { AppIcon } from "@namera-ai/ui/components/brand/app-icon"
import { Icon } from "@namera-ai/ui/icons/icon"
import { CodeIcon, GlobeIcon, GuideIcon, SettingsIcon } from "@namera-ai/ui/icons/set"
import { cn } from "@namera-ai/ui/lib/cn"
import { GrainGradient } from "@paper-design/shaders-react"
import { useState } from "react"
import { LitMark, TileStill } from "../../features/social/art.tsx"
import { Artboard, Scaled } from "../../features/social/artboard.tsx"
import { LiveShader, still } from "../../features/social/live-shader.tsx"
import { Section } from "../../features/social/section.tsx"
import { type SpecRow, SpecSheet } from "../../features/social/spec-sheet.tsx"
import { Zone, ZoneSwitch } from "../../features/social/zones.tsx"

export const meta = {
  description: "The icon each platform asks for: store master, desktop, web clip, PWA and the 3D tile."
}

const SPEC: ReadonlyArray<SpecRow> = [
  ["App Store", "1024 × 1024", "full square, no transparency, iOS masks it"],
  ["macOS", "1024 × 1024", "824 px squircle centred, transparent around it"],
  ["Apple touch icon", "180 × 180", "web clip, no transparency"],
  ["PWA", "192 × 192 and 512 × 512", "purpose any, transparent corners"],
  ["PWA maskable", "512 × 512, full bleed", "mark inside the 80% safe circle"],
  ["Mark", "52% of the tile", "optical centre 1% above the middle"],
  ["Glow", "#c9ccff at 16%, below the mark", "the only colour"],
  ["Favicons", "16, 32 and 48 px", "hinted pixel mark, see Profile pictures"]
]

/** The icon centred in a square artboard, `share` of its width. */
function Centred(
  { size, share, shadow = false }: { readonly size: number; readonly share: number; readonly shadow?: boolean }
) {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <AppIcon size={Math.round(size * share)} shadow={shadow} />
    </div>
  )
}

const DOCK_OTHERS = [["docs", GuideIcon], ["browser", GlobeIcon], ["namera", null], ["code", CodeIcon], [
  "settings",
  SettingsIcon
]] as const

function Dock({ theme }: { readonly theme: "light" | "dark" }) {
  const light = theme === "light"
  return (
    <div className="relative isolate grid h-[300px] items-end justify-items-center overflow-hidden rounded-2xl pb-[18px] shadow-[inset_0_0_0_0.75px_var(--line-2)]">
      <LiveShader className={cn("inset-0 -z-10", light ? "bg-[#d9dae2]" : "bg-ink-0")}>
        <GrainGradient
          {...still}
          colorBack={light ? "#d9dae2" : "#000000"}
          colors={light ? ["#f4f4f7", "#babdc9", "#e4e5ec"] : ["#121216", "#33353c", "#18181c"]}
          softness={0.9}
          intensity={0.3}
          noise={0.3}
          shape="wave"
          frame={light ? 600 : 2400}
          maxPixelCount={900 * 360}
        />
      </LiveShader>
      <div
        className={cn(
          "flex items-end gap-2.5 rounded-[22px] px-2.5 pt-2 pb-2.5",
          light
            ? "bg-[#eeeef2] shadow-[inset_0_0_0_0.75px_rgb(255_255_255/0.7),0_10px_30px_-10px_rgb(0_0_0/0.3)]"
            : "bg-ink-2 shadow-[inset_0_0_0_0.75px_var(--line-2),0_10px_30px_-10px_#000]"
        )}
      >
        {DOCK_OTHERS.map(([app, other]) =>
          other === null ?
            (
              <span key={app} className="relative grid justify-items-center">
                <AppIcon size={60} shadow title="Namera" />
                <i className={cn("absolute -bottom-[7px] size-1 rounded-full", light ? "bg-ink-3" : "bg-fg-2")} />
              </span>
            ) :
            (
              <span
                key={app}
                className={cn(
                  "grid size-[60px] place-items-center rounded-[14px]",
                  light
                    ? "bg-[linear-gradient(180deg,#fbfbfc,#e3e4ea)] text-fg-3 shadow-[inset_0_0_0_0.75px_rgb(0_0_0/0.08),0_2px_6px_rgb(0_0_0/0.12)]"
                    : "bg-ink-4 text-fg-3 shadow-[inset_0_0_0_0.75px_var(--line-2),0_2px_6px_rgb(0_0_0/0.4)]"
                )}
              >
                <Icon icon={other} size={26} />
              </span>
            )
        )}
      </div>
    </div>
  )
}

/** Full-bleed art for the maskable icon: the platform cuts its own shape out of it. */
function MaskableArt() {
  return (
    <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(60%_50%_at_50%_0%,rgb(255_255_255/0.08),transparent_70%),radial-gradient(40%_32%_at_50%_60%,rgb(201_204_255/0.12),transparent),linear-gradient(#18181c,#060607)]">
      <LitMark size={512 * 0.4 * (220 / 180)} />
    </div>
  )
}

const MASKS = [["Circle", "50%"], ["Squircle", "30%"], ["Rounded", "18%"], ["Teardrop", "50% 50% 50% 14%"]] as const

function Maskable() {
  const [zones, setZones] = useState(true)
  return (
    <div className="flex flex-wrap items-end gap-10">
      <div className="grid w-full max-w-[340px] gap-4">
        <ZoneSwitch label="Safe zone" show={zones} onChange={setZones} />
        <Artboard
          name="Maskable"
          file="namera-pwa-maskable-512"
          w={512}
          h={512}
          shape="flat"
          note="purpose: maskable"
          overlay={
            <Zone
              w={512}
              h={512}
              x={51}
              y={51}
              zw={410}
              zh={410}
              label="80% safe circle"
              labelAt="inside-bottom"
              round
              show={zones}
            />
          }
        >
          <MaskableArt />
        </Artboard>
      </div>
      <div className="flex flex-wrap gap-6 pb-12">
        {MASKS.map(([name, radius]) => (
          <figure key={name} className="m-0 grid justify-items-center gap-2.5">
            <span className="overflow-hidden shadow-[0_0_0_0.75px_var(--line-2)]" style={{ borderRadius: radius }}>
              <Scaled w={512} h={512} width={96}>
                <MaskableArt />
              </Scaled>
            </span>
            <figcaption className="font-mono text-[11.5px] leading-none text-fg-3">{name}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  )
}

export default function AppIconsDemo() {
  return (
    <div className="grid gap-20">
      <Section title="Masters" className="items-start gap-7 sm:grid-cols-2">
        <Artboard name="App Store" file="namera-app-store-1024" w={1024} h={1024} note="No transparency">
          <Centred size={1024} share={1} />
        </Artboard>
        <Artboard name="3D tile" file="namera-app-icon-3d-1024" w={1024} h={1024} note="Marketing only">
          <div className="absolute inset-0 grid place-items-center">
            <TileStill kind="mark" size={900} />
          </div>
        </Artboard>
      </Section>

      <Section
        title="Per platform"
        note="Each downloads at the size the platform asks for."
        className="items-start gap-7 sm:grid-cols-2"
      >
        <Artboard name="macOS" file="namera-macos-1024" w={1024} h={1024} clear note="824 tile">
          <Centred size={1024} share={824 / 1024} shadow />
        </Artboard>
        <Artboard name="Apple touch icon" file="apple-touch-icon" w={180} h={180} note="Web clip">
          <Centred size={180} share={1} />
        </Artboard>
        <Artboard name="PWA" file="namera-pwa-192" w={192} h={192} clear note="purpose: any">
          <Centred size={192} share={1} />
        </Artboard>
        <Artboard name="PWA" file="namera-pwa-512" w={512} h={512} clear note="purpose: any">
          <Centred size={512} share={1} />
        </Artboard>
      </Section>

      <Section title="On the dock" className="gap-7 md:grid-cols-2">
        <Dock theme="light" />
        <Dock theme="dark" />
      </Section>

      <Section title="PWA maskable" note="Android crops the full-bleed square to any of these.">
        <Maskable />
      </Section>

      <Section title="3D sizes" note="The rendered tile for marketing, never for the OS.">
        <div className="flex flex-wrap items-end gap-8">
          {[220, 140, 88].map((size) => (
            <figure key={size} className="m-0 grid justify-items-center gap-2.5">
              <TileStill kind="mark" size={size} />
              <figcaption className="font-mono text-[11.5px] leading-none text-fg-3 tabular-nums">{size}</figcaption>
            </figure>
          ))}
        </div>
      </Section>

      <SpecSheet title="Namera app icons" rows={SPEC} />
    </div>
  )
}
