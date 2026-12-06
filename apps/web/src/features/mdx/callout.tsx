import { cn } from "@namera-ai/ui/lib/cn"
import type { ReactNode } from "react"

const tones = {
  note: "shadow-[inset_0_0_0_1px_var(--line-2)] bg-ink-1",
  warn: "shadow-[inset_0_0_0_1px_#4f3a17] bg-[#140f06]",
  danger: "shadow-[inset_0_0_0_1px_#52222a] bg-[#150a0b]"
} as const

const labels = { note: "Note", warn: "Warning", danger: "Danger" } as const

/** A boxed aside in MDX: `<Callout tone="warn">…</Callout>`. */
export function Callout(
  { tone = "note", title, children }: {
    readonly tone?: keyof typeof tones
    readonly title?: string
    readonly children: ReactNode
  }
) {
  return (
    <aside className={cn("my-6 grid gap-1.5 rounded-2xl px-5 py-4 text-sm leading-relaxed text-fg-2", tones[tone])}>
      <span
        className={cn(
          "font-mono text-label uppercase",
          tone === "note" ? "text-fg-3" : tone === "warn" ? "text-warn" : "text-deny"
        )}
      >
        {title ?? labels[tone]}
      </span>
      <div className="[&>p]:my-0">{children}</div>
    </aside>
  )
}
