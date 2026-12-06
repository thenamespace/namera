import { Button } from "@namera-ai/ui/components/ui/button"
import { Kbd, KbdGroup, KbdShortcut } from "@namera-ai/ui/components/ui/kbd"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Key caps, and shortcuts formatted for the platform by ui-sdk (⌘K or Ctrl+K)." }

const shortcuts = [
  { keys: "mod+k", label: "Open the command palette" },
  { keys: "mod+shift+r", label: "Revoke the selected session" },
  { keys: "mod+enter", label: "Sign and send" }
]

export default function KbdDemo() {
  return (
    <div className="grid gap-6">
      <Preview className="gap-6">
        <KbdGroup>
          <Kbd size="lg">⌘</Kbd>
          <Kbd size="lg">K</Kbd>
        </KbdGroup>
        <KbdGroup>
          <Kbd>Shift</Kbd>
          <span>+</span>
          <Kbd>Esc</Kbd>
        </KbdGroup>
        <Kbd size="sm">↵</Kbd>
        <Button kbd={<KbdShortcut keys="mod+k" variant="flat" size="sm" />}>Search</Button>
      </Preview>
      <Preview label="Platform shortcuts">
        <div className="grid w-96 overflow-hidden rounded-[18px] bg-ink-1 shadow-hairline">
          {shortcuts.map((shortcut) => (
            <div
              key={shortcut.keys}
              className="flex items-center gap-3 px-3.5 py-2.5 not-first:border-t-[0.75px] not-first:border-line-1"
            >
              <span className="flex-1 font-sans text-[13.5px] text-fg-2">{shortcut.label}</span>
              <KbdShortcut keys={shortcut.keys} />
            </div>
          ))}
        </div>
      </Preview>
    </div>
  )
}
