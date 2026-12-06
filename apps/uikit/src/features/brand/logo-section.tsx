import { Logo } from "@namera-ai/ui/components/brand/logo"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "One mark, built from bars. Four lockups, one bar of clear space." }

const LOCKUPS = [
  ["Horizontal", "horizontal", 26],
  ["Stacked", "stacked", 22],
  ["Mark", "mark", 48],
  ["Wordmark", "wordmark", 30]
] as const

const hatch =
  "outline-[0.75px] outline-dashed outline-fg-3 bg-[repeating-linear-gradient(45deg,rgb(255_255_255/0.06)_0_1px,transparent_1px_5px)]"

export default function LogoDemo() {
  return (
    <div className="grid gap-6">
      <Preview className="min-h-80">
        <Logo lockup="mark" size={160} />
      </Preview>
      <Preview label="Lockups" className="grid grid-cols-4 gap-3 p-4">
        {LOCKUPS.map(([name, lockup, size]) => (
          <figure key={name} className="m-0 grid gap-3">
            <div className="grid h-40 place-items-center rounded-xl bg-ink-0 shadow-hairline">
              <Logo lockup={lockup} size={size} />
            </div>
            <figcaption className="text-label text-fg-3 uppercase">{name}</figcaption>
          </figure>
        ))}
      </Preview>
      <Preview label="Clear space · one bar height on every side" className="gap-16">
        <Logo lockup="mark" size={96} clearSpace className={hatch} />
        <Logo lockup="horizontal" size={40} clearSpace className={hatch} />
      </Preview>
    </div>
  )
}
