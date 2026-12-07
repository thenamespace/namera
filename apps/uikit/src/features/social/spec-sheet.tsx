import { Button } from "@namera-ai/ui/components/ui/button"
import { useCopy } from "@namera-ai/ui/hooks/use-copy"
import { Icon } from "@namera-ai/ui/icons/icon"
import { CheckIcon, CopyIcon } from "@namera-ai/ui/icons/set"

/** One line of a platform spec: what, the value, and an optional note. */
export type SpecRow = readonly [label: string, value: string, note?: string]

/** The spec as plain text, one `label: value (note)` line per row under a title. */
const specText = (title: string, rows: ReadonlyArray<SpecRow>) =>
  [title, ...rows.map(([label, value, note]) => `${label}: ${value}${note === undefined ? "" : ` (${note})`}`)].join(
    "\n"
  )

/** A size sheet: the rows as a hairline table, and a "Copy spec" button that copies them as plain text. */
export function SpecSheet(
  { title, rows, heading = "Spec" }: {
    readonly title: string
    readonly rows: ReadonlyArray<SpecRow>
    readonly heading?: string
  }
) {
  const { copied, copy } = useCopy()
  return (
    <section className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="m-0 font-sans text-title font-medium text-fg-1">{heading}</h2>
        <Button variant="outline" size="sm" onClick={() => void copy(specText(title, rows))}>
          <Icon icon={copied ? CheckIcon : CopyIcon} size={14} className={copied ? "text-allow" : undefined} />
          {copied ? "Copied" : "Copy spec"}
        </Button>
      </div>
      <dl className="m-0 grid overflow-hidden rounded-2xl bg-ink-1 shadow-[inset_0_0_0_1px_var(--line-2)]">
        {rows.map(([label, value, note]) => (
          <div
            key={label}
            className="grid gap-x-6 gap-y-1 border-t border-line-1 px-5 py-3.5 first:border-t-0 sm:grid-cols-[minmax(0,10rem)_minmax(0,1fr)_auto]"
          >
            <dt className="text-[13.5px] text-fg-1">{label}</dt>
            <dd className="m-0 font-mono text-[12.5px] text-fg-2 tabular-nums">{value}</dd>
            {note !== undefined && <dd className="m-0 text-[12.5px] text-fg-3 sm:text-right">{note}</dd>}
          </div>
        ))}
      </dl>
    </section>
  )
}
