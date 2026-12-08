import { MagicMove } from "@namera-ai/ui/code/magic-move"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Step through code as it grows: tokens glide to their new places between states." }

const signature = `function debounce(fn, wait) {
}`
const typed = `function debounce<T extends (...args: any[]) => void>(fn: T, wait: number) {
}`
const body = `function debounce<T extends (...args: any[]) => void>(fn: T, wait: number) {
  let timer: ReturnType<typeof setTimeout> | undefined
  return (...args: Parameters<T>) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), wait)
  }
}`

const steps = [
  { label: "Signature", code: signature },
  { label: "Types", code: typed },
  { label: "Body", code: body },
  {
    label: "Usage",
    code: `${body}

const onResize = debounce(() => console.log(window.innerWidth), 200)
window.addEventListener("resize", onResize)`
  }
]

export default function MagicMoveDemo() {
  return (
    <div className="grid gap-16">
      <Preview label="Writing a debounce">
        <MagicMove title="debounce.ts" steps={steps} />
      </Preview>
    </div>
  )
}
