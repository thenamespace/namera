import { Logo } from "@namera-ai/ui/components/brand/logo"
import { cn } from "@namera-ai/ui/lib/cn"
import { Fragment, type ReactNode } from "react"
import { CodeCard } from "../code-card.tsx"
import type { Placement, UiSettings } from "./composition.ts"

/* The optional UI pieces laid over a composition, each drawn at reference size and placed by its centre. */

const lines = (text: string) => text.split("\n").map((line) => line.trim()).filter((line) => line !== "")

function Placed(
  { at, unit, children }: { readonly at: Placement; readonly unit: number; readonly children: ReactNode }
) {
  return (
    <div
      className="absolute"
      style={{
        left: `${at.x}%`,
        top: `${at.y}%`,
        transform: `translate(-50%, -50%) scale(${at.scale * unit})`
      }}
    >
      {children}
    </div>
  )
}

/** A dark box with a hairline edge and a faint top light, the surface every UI piece sits on. */
const surface =
  "bg-[#0d0d10] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12),inset_0_1px_0_rgb(255_255_255/0.06),0_30px_70px_-30px_#000]"

/** Labelled boxes joined by arrows, as in an explainer: "Your app → ESP → MTA". */
function Diagram({ nodes, direction }: { readonly nodes: string; readonly direction: "row" | "column" }) {
  const row = direction === "row"
  return (
    <div className={cn("flex items-center", row ? "flex-row" : "flex-col")}>
      {lines(nodes).map((line, i) => {
        const ghost = line.startsWith("~")
        const label = ghost ? line.slice(1).trim() : line
        return (
          // oxlint-disable-next-line react/no-array-index-key -- the same label may appear twice
          <Fragment key={`${i}${label}`}>
            {i > 0 && (
              <span className={cn("relative flex items-center justify-center", row ? "h-px w-12" : "h-11 w-px")}>
                <span className={cn("absolute bg-white/22", row ? "inset-x-0 h-px" : "inset-y-0 w-px")} />
                <svg
                  viewBox="0 0 8 8"
                  className={cn("absolute size-2 fill-white/45", row ? "-right-0.5" : "-bottom-0.5 rotate-90")}
                >
                  <path d="M0 0 8 4 0 8z" />
                </svg>
              </span>
            )}
            <span
              className={cn(
                "inline-flex h-[52px] min-w-[132px] items-center justify-center rounded-[14px] px-6 font-sans text-[17px] font-medium tracking-[-0.01em] whitespace-nowrap text-[#d6d6da]",
                surface,
                ghost && "opacity-35"
              )}
            >
              {label}
            </span>
          </Fragment>
        )
      })}
    </div>
  )
}

/** A product window fading out at its far edges, with `Label: value` stat tiles and placeholder rows. */
function Window({ title, stats }: { readonly title: string; readonly stats: string }) {
  const tiles = lines(stats).map((line) => {
    const at = line.indexOf(":")
    return at === -1 ? ["", line] as const : [line.slice(0, at).trim(), line.slice(at + 1).trim()] as const
  })
  return (
    <div
      className={cn("w-[640px] overflow-hidden rounded-[24px]", surface)}
      style={{
        maskImage: "linear-gradient(90deg, #000 60%, transparent), linear-gradient(#000 55%, transparent)",
        maskComposite: "intersect"
      }}
    >
      <div className="flex h-12 items-center gap-2 border-b border-white/8 px-5">
        {[0, 1, 2].map((dot) => (
          <i key={dot} className="size-3 rounded-full shadow-[inset_0_0_0_1.5px_rgb(255_255_255/0.18)]" />
        ))}
      </div>
      <div className="grid gap-6 p-7">
        <div className="grid gap-2">
          <span className="font-sans text-[22px] font-medium tracking-[-0.01em] text-[#e6e6ea]">{title}</span>
          <span className="h-2.5 w-[46%] rounded-full bg-white/7" />
        </div>
        {tiles.length > 0 && (
          <div className="grid grid-cols-3 gap-3">
            {tiles.map(([label, value]) => (
              <div
                key={label + value}
                className="grid gap-2 rounded-2xl p-4 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)]"
              >
                <span className="font-sans text-[13px] text-[#8c8c92]">{label}</span>
                <span className="font-sans text-[22px] font-medium text-[#e6e6ea] tabular-nums">{value}</span>
              </div>
            ))}
          </div>
        )}
        <div className="grid gap-4">
          {[72, 54, 86, 40, 66].map((width) => (
            <span key={width} className="h-2.5 rounded-full bg-white/6" style={{ width: `${width}%` }} />
          ))}
        </div>
      </div>
    </div>
  )
}

function Chips({ items, mono }: { readonly items: string; readonly mono: boolean }) {
  return (
    <div className="flex max-w-[1100px] flex-wrap justify-center gap-3">
      {lines(items).map((item) => (
        <span
          key={item}
          className={cn(
            "inline-flex h-11 items-center gap-2.5 rounded-xl px-4 leading-none whitespace-nowrap text-[#d6d6da]",
            surface,
            mono ? "font-mono text-[15px]" : "font-sans text-[17px] font-medium"
          )}
        >
          {!mono && <i className="size-[7px] rounded-full bg-white/55" />}
          {item}
        </span>
      ))}
    </div>
  )
}

/** Every enabled UI piece; the footer runs along the bottom edge, inset like the text. */
export function Overlays({ ui, unit }: { readonly ui: UiSettings; readonly unit: number }) {
  return (
    <>
      {ui.window.on && (
        <Placed at={ui.window} unit={unit}>
          <Window title={ui.window.title} stats={ui.window.stats} />
        </Placed>
      )}
      {ui.diagram.on && (
        <Placed at={ui.diagram} unit={unit}>
          <Diagram nodes={ui.diagram.nodes} direction={ui.diagram.direction} />
        </Placed>
      )}
      {ui.code.on && (
        <Placed at={ui.code} unit={unit}>
          <CodeCard file={ui.code.file} code={ui.code.text} fontSize={19} className="relative w-max min-w-[420px]" />
        </Placed>
      )}
      {ui.chips.on && (
        <Placed at={ui.chips} unit={unit}>
          <Chips items={ui.chips.items} mono={ui.chips.mono} />
        </Placed>
      )}
      {ui.logo.on && (
        <Placed at={ui.logo} unit={unit}>
          <Logo size={30} title={null} className="text-[#f2f2f3]" />
        </Placed>
      )}
      {ui.footer.on && (
        <div
          className="absolute flex items-center justify-between font-mono leading-none text-[#7c7c82] tabular-nums"
          style={{ left: 72 * unit, right: 72 * unit, bottom: 48 * unit, fontSize: 18 * unit }}
        >
          <span>{ui.footer.left}</span>
          <span>{ui.footer.right}</span>
        </div>
      )}
    </>
  )
}
