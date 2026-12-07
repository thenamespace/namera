import { SegmentedControl, SegmentedControlItem } from "@namera-ai/ui/components/ui/segmented-control"
import { cn } from "@namera-ai/ui/lib/cn"

const LABEL_AT = {
  inside: "top-1.5 left-2",
  "inside-bottom": "bottom-[8%] left-1/2 -translate-x-1/2",
  right: "top-0 left-[calc(100%+10px)]",
  above: "bottom-[calc(100%+8px)] -left-px",
  below: "top-[calc(100%+8px)] -left-px"
} as const

/** A platform crop or safe area over an artboard preview, placed in artboard px and drawn in % of it. */
export function Zone(
  { w, h, x, y, zw, zh, label, tone = "active", show, round = false, labelAt = "inside" }: {
    /** The artboard's size. */
    readonly w: number
    readonly h: number
    /** The zone's box in artboard px. */
    readonly x: number
    readonly y: number
    readonly zw: number
    readonly zh: number
    readonly label: string
    /** `active` is what stays visible; `deny` is what something covers. */
    readonly tone?: "active" | "deny"
    readonly show: boolean
    readonly round?: boolean
    /** Inside the zone (top left or bottom centre), or as a filled tag outside it. */
    readonly labelAt?: "inside" | "inside-bottom" | "right" | "above" | "below"
  }
) {
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute border border-dashed transition-opacity duration-(--duration-base)",
        tone === "deny" ? "border-deny/85 bg-deny/10" : "border-active/80 bg-active/6",
        round ? "rounded-full" : "rounded-sm",
        !show && "opacity-0"
      )}
      style={{
        left: `${(x / w) * 100}%`,
        top: `${(y / h) * 100}%`,
        width: `${(zw / w) * 100}%`,
        height: `${(zh / h) * 100}%`
      }}
    >
      <span
        className={cn(
          "absolute font-mono text-[10.5px] leading-none font-medium tracking-[0.06em] whitespace-nowrap uppercase",
          LABEL_AT[labelAt],
          labelAt.startsWith("inside")
            ? (tone === "deny" ? "text-deny" : "text-active")
            : "rounded-[5px] bg-active px-1.5 py-1 text-ink-0"
        )}
      >
        {label}
      </span>
    </span>
  )
}

/** Shows or hides an artboard's zones: "Safe area" / "Clean". */
export function ZoneSwitch(
  { show, onChange, label = "Safe area" }: {
    readonly show: boolean
    readonly onChange: (show: boolean) => void
    readonly label?: string
  }
) {
  return (
    <SegmentedControl
      aria-label={label}
      size="sm"
      value={show ? "zones" : "clean"}
      onValueChange={(value) => onChange(value === "zones")}
      className="justify-self-start"
    >
      <SegmentedControlItem value="zones">{label}</SegmentedControlItem>
      <SegmentedControlItem value="clean">Clean</SegmentedControlItem>
    </SegmentedControl>
  )
}
