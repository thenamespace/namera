import { Badge } from "@namera-ai/ui/components/ui/badge"
import { Button } from "@namera-ai/ui/components/ui/button"
import { Icon } from "@namera-ai/ui/icons/icon"
import { CheckIcon, CloseIcon, KeyIcon } from "@namera-ai/ui/icons/set"
import { cn } from "@namera-ai/ui/lib/cn"
import { type CSSProperties, type ReactNode, useState } from "react"
import { Preview } from "../../features/docs/preview.tsx"
import { CopyToken } from "../../features/foundations/copy-token.tsx"

export const meta = {
  description: "A 4px grid, soft radii, and depth from edges rather than light. Floating panels add a soft drop."
}

// Tailwind's spacing scale: one step is --spacing, 4px.
const space = [
  [1, "size-1"],
  [2, "size-2"],
  [3, "size-3"],
  [4, "size-4"],
  [5, "size-5"],
  [6, "size-6"],
  [8, "size-8"],
  [10, "size-10"],
  [12, "size-12"],
  [16, "size-16"],
  [20, "size-20"],
  [24, "size-24"]
] as const

// The --radius-* tokens in theme.css, and where the components use them.
const radii = [
  ["rounded-xs", "6px", "Small marks"],
  ["rounded-sm", "8px", "Drawer handle"],
  ["rounded-md", "10px", "Kbd, avatar"],
  ["rounded-lg", "12px", "Tooltip, small controls"],
  ["rounded-xl", "16px", "Button, input"],
  ["rounded-2xl", "20px", "Card, popover"],
  ["rounded-3xl", "24px", "Sheet"],
  ["rounded-full", "full", "Pill, switch, dot"]
] as const

const lifts = [
  ["surface-card", "Flat: one line-1 edge", "Cards, rows", "surface-card"],
  ["shadow-lift-1", "One line-2 edge", "Raised controls", "bg-ink-1 shadow-lift-1"],
  ["shadow-lift-2", "Edge and an 8px drop", "Toolbar, slider thumb", "bg-ink-1 shadow-lift-2"],
  ["shadow-lift-3", "Edge and a 16px drop", "Menus, selects, popovers", "bg-ink-0 shadow-lift-3"]
] as const

const recipes = [
  ["control", "Buttons, toggles, triggers", "control text-fg-2"],
  ["control-primary", "The one action that matters", "control-primary"],
  ["surface-card", "Cards", "surface-card text-fg-2"],
  ["surface-float", "Floating panels", "surface-float text-fg-2"],
  ["hairline", "An edge that follows the radius", "hairline bg-ink-1 text-fg-2"]
] as const

function Frame(
  { label, verdict, children }: { readonly label: string; readonly verdict: ReactNode; readonly children: ReactNode }
) {
  return (
    <figure className="m-0 grid content-start gap-4">
      <figcaption className="font-mono text-[11.5px] text-fg-3">{label}</figcaption>
      {children}
      <p className="m-0 flex items-center gap-2 text-[13px] text-fg-2">{verdict}</p>
    </figure>
  )
}

function GrantCard() {
  return (
    <div className="grid gap-3 p-4">
      <div className="flex items-center gap-2.5">
        <span className="control grid size-8 place-items-center rounded-lg text-fg-1">
          <Icon icon={KeyIcon} size={15} />
        </span>
        <span className="font-sans text-sm font-medium text-fg-1">trading-agent</span>
        <Badge tone="active" dot size="sm" className="ml-auto">Active</Badge>
      </div>
      {[["Spend", "340 / 500 USDC"], ["Expires", "6d 23h"]].map(([label, value]) => (
        <div key={label} className="flex items-baseline justify-between">
          <span className="font-mono text-label text-fg-3 uppercase">{label}</span>
          <span className="text-[13px] text-fg-1 tabular-nums">{value}</span>
        </div>
      ))}
    </div>
  )
}

// Bottom to top: the drop, the black fill, the edge, then the content.
const layers = [
  ["Drop", "shadow-[0_16px_32px_-12px_rgb(0_0_0/0.9)] bg-ink-0/40"],
  ["Fill", "bg-ink-0"],
  ["Edge", "shadow-[inset_0_0_0_1px_var(--line-2)]"],
  ["Content", ""]
] as const

function Anatomy() {
  const [open, setOpen] = useState(true)
  return (
    <div className="grid gap-5">
      <Button size="sm" className="justify-self-start" onClick={() => setOpen((value) => !value)}>
        {open ? "Collapse" : "Explode"}
      </Button>
      <div className="relative grid h-[400px] place-items-center overflow-hidden [perspective:1400px]">
        <div
          className="relative h-[132px] w-[min(300px,70vw)] transition-transform duration-(--duration-enter) ease-glide [transform-style:preserve-3d]"
          style={{ transform: open ? "rotateX(56deg) rotateZ(-32deg)" : "none" }}
        >
          {layers.map(([name, look], i) => (
            <div
              key={name}
              className={cn(
                "absolute inset-0 rounded-2xl transition-transform duration-(--duration-enter) ease-glide",
                look,
                // The drop and the black fill vanish against the black page, so a dashed guide marks them apart.
                open && (name === "Drop" || name === "Fill") && "outline outline-1 outline-dashed outline-line-3"
              )}
              style={{ transform: `translateZ(${open ? i * 46 : 0}px)` } satisfies CSSProperties}
            >
              {name === "Content" && <GrantCard />}
              <span
                className={cn(
                  "absolute top-1/2 left-full ml-5 font-mono text-[11px] whitespace-nowrap text-fg-3 transition-opacity duration-(--duration-base)",
                  open ? "opacity-100" : "opacity-0"
                )}
              >
                {name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function SpaceDemo() {
  return (
    <div className="grid gap-16">
      <Preview label="Spacing" className="flex-col items-stretch">
        <div className="flex flex-wrap items-end gap-x-5 gap-y-6">
          {space.map(([step, size]) => (
            <div key={step} className="grid justify-items-start gap-2">
              <span className={cn(size, "rounded-[3px] bg-fg-1/85")} />
              <span className="font-mono text-[11px] text-fg-1">{step * 4}</span>
              <span className="font-mono text-[11px] text-fg-4">{step}</span>
            </div>
          ))}
        </div>
        <p className="m-0 text-[13px] text-fg-3">One step is 4px: gap-3 is 12px, p-6 is 24px.</p>
      </Preview>

      <Preview label="Radius" className="grid items-start grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-4">
        {radii.map(([utility, px, use]) => (
          <div key={utility} className="grid content-start gap-4">
            <span className={cn(utility, "size-20 shadow-[inset_0_0_0_1.5px_var(--fg-3)]")} />
            <div className="grid gap-0.5">
              <CopyToken label={utility} className="justify-self-start text-fg-1" />
              <span className="text-[12.5px] text-fg-3">{px}, {use}</span>
            </div>
          </div>
        ))}
      </Preview>

      <Preview label="Elevation" className="grid items-start grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-4">
        {lifts.map(([utility, spec, use, look]) => (
          <div key={utility} className="grid content-start gap-4">
            <span className={cn(look, "h-28 rounded-2xl")} />
            <div className="grid gap-0.5">
              <CopyToken label={utility} className="justify-self-start text-fg-1" />
              <span className="text-[12.5px] text-fg-2">{spec}</span>
              <span className="text-[12.5px] text-fg-4">{use}</span>
            </div>
          </div>
        ))}
      </Preview>

      <Preview label="Surface recipes" className="grid items-start grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-5">
        {recipes.map(([utility, use, look]) => (
          <div key={utility} className="grid content-start gap-4">
            <span className={cn(look, "grid h-20 place-items-center rounded-xl text-[13px] font-medium")}>Aa</span>
            <div className="grid gap-0.5">
              <CopyToken label={utility} className="justify-self-start text-fg-1" />
              <span className="text-[12.5px] text-fg-3">{use}</span>
            </div>
          </div>
        ))}
      </Preview>

      <Preview label="Hairlines, not borders" className="grid items-start gap-x-12 gap-y-10 md:grid-cols-2">
        <Frame
          label="shadow-hairline"
          verdict={
            <>
              <Icon icon={CheckIcon} size={14} className="text-allow" />{" "}
              An inset edge follows the radius and takes no space
            </>
          }
        >
          <span className="hairline grid h-16 w-44 place-items-center rounded-xl text-[13px] text-fg-1">
            Session details
          </span>
        </Frame>
        <Frame
          label="border: 1px solid #333"
          verdict={
            <>
              <Icon icon={CloseIcon} size={14} className="text-deny" /> A grey border reads heavier and shifts layout
            </>
          }
        >
          <span className="grid h-16 w-44 place-items-center rounded-xl border border-[#333] text-[13px] text-fg-1">
            Session details
          </span>
        </Frame>
      </Preview>

      <Preview label="Layers of a card" className="flex-col items-stretch">
        <Anatomy />
      </Preview>
    </div>
  )
}
