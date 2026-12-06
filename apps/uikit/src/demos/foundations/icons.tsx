import { useCopy } from "@namera-ai/ui/hooks/use-copy"
import { Icon, type IconSvgElement } from "@namera-ai/ui/icons/icon"
import * as glyphs from "@namera-ai/ui/icons/namera"
import * as set from "@namera-ai/ui/icons/set"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Hugeicons at a 1.5px stroke for interface. Namera glyphs for our own nouns." }

const words = (name: string) => name.replace(/(Icon|Glyph)$/, "").replace(/([a-z])([A-Z])/g, "$1 $2")

function IconCell({ name, icon }: { readonly name: string; readonly icon: IconSvgElement }) {
  const { copied, copy } = useCopy()
  return (
    <button
      type="button"
      onClick={() => void copy(`<Icon icon={${name}} />`)}
      aria-label={`Copy ${name}`}
      className="group grid h-[104px] cursor-pointer place-items-center content-center gap-2.5 rounded-xl text-fg-2 transition-[background,color,box-shadow] duration-(--duration-fast) ease-glide hover:bg-white/3 hover:text-fg-1 hover:shadow-hairline focus-visible:focus-ring"
    >
      <Icon icon={icon} size={20} />
      <span className="text-[12px] text-fg-1">{copied ? "Copied" : words(name)}</span>
      <span className="font-mono text-[10.5px] text-fg-4 group-hover:text-fg-3">{name}</span>
    </button>
  )
}

const tones = {
  rest: "text-fg-1",
  active: "text-active bg-active/10 shadow-[inset_0_0_0_0.75px_rgb(74_163_255/0.4)]",
  allow: "text-allow bg-allow/10 shadow-[inset_0_0_0_0.75px_rgb(61_220_151/0.4)]",
  deny: "text-deny bg-deny/10 shadow-[inset_0_0_0_0.75px_rgb(255_97_102/0.4)]",
  muted: "text-fg-3"
} as const

function Chip(
  { icon, tone, caption }: {
    readonly icon: IconSvgElement
    readonly tone: keyof typeof tones
    readonly caption: string
  }
) {
  return (
    <div className="grid justify-items-center gap-2.5">
      <span className={`glass relative grid size-10 place-items-center rounded-xl ${tones[tone]}`}>
        <Icon icon={icon} size={20} />
      </span>
      <span className="text-[12px] text-fg-3">{caption}</span>
    </div>
  )
}

export default function IconsDemo() {
  return (
    <div className="grid gap-6">
      <Preview
        label="Interface set · icons/set · click to copy"
        className="grid grid-cols-[repeat(auto-fill,minmax(128px,1fr))] gap-1 p-2"
      >
        {Object.entries(set).map(([name, icon]) => <IconCell key={name} name={name} icon={icon} />)}
      </Preview>

      <Preview label="Namera glyphs · icons/namera" className="grid grid-cols-3 gap-3 p-4">
        {Object.entries(glyphs).map(([name, icon]) => (
          <div key={name} className="surface-card grid gap-4 rounded-2xl p-4">
            <div className="grid h-32 place-items-center rounded-xl bg-ink-0 text-fg-1 shadow-hairline">
              <Icon icon={icon} size={48} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-fg-1">{words(name)}</span>
              <span className="flex items-center gap-3 text-fg-2">
                <Icon icon={icon} size={16} />
                <Icon icon={icon} size={20} />
                <Icon icon={icon} size={24} />
              </span>
            </div>
          </div>
        ))}
      </Preview>

      <Preview label="Sizes" className="gap-12">
        {[14, 16, 20, 24].map((size) => (
          <div key={size} className="grid justify-items-center gap-3">
            <span className="flex items-center gap-3 text-fg-1">
              <Icon icon={set.KeyIcon} size={size} />
              <Icon icon={set.PolicyIcon} size={size} />
              <Icon icon={glyphs.GrantGlyph} size={size} />
              <Icon icon={set.AgentIcon} size={size} />
            </span>
            <span className="font-mono text-[11px] text-fg-3">{size}px</span>
          </div>
        ))}
      </Preview>

      <Preview label="Icon chips · colour only for state" className="gap-10">
        <Chip icon={glyphs.SessionKeyGlyph} tone="rest" caption="Rest" />
        <Chip icon={glyphs.AgentGlyph} tone="active" caption="Active" />
        <Chip icon={set.AllowedIcon} tone="allow" caption="Allowed" />
        <Chip icon={set.BlockedIcon} tone="deny" caption="Blocked" />
        <Chip icon={glyphs.RevokeGlyph} tone="deny" caption="Revoked" />
        <Chip icon={set.GasIcon} tone="muted" caption="Muted" />
      </Preview>
    </div>
  )
}
