import { LabeledSeparator, Separator } from "@namera-ai/ui/components/ui/separator"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "A thin line that divides content, horizontally or vertically." }

export default function SeparatorDemo() {
  return (
    <div className="grid gap-16">
      <Preview label="Horizontal">
        <div className="grid w-full max-w-md gap-4">
          <div className="grid gap-1">
            <b className="text-sm font-medium text-fg-1">Radix Primitives</b>
            <span className="text-xs text-fg-3">An open-source UI component library.</span>
          </div>
          <Separator />
          <p className="m-0 text-sm text-fg-3">Unstyled, accessible components for building design systems.</p>
          <Separator fade />
          <LabeledSeparator>or</LabeledSeparator>
        </div>
      </Preview>
      <Preview label="Vertical">
        <nav aria-label="Links" className="flex h-5 items-center gap-4 text-sm text-fg-2">
          <span>Blog</span>
          <Separator orientation="vertical" />
          <span>Docs</span>
          <Separator orientation="vertical" fade />
          <span>Source</span>
        </nav>
      </Preview>
    </div>
  )
}
