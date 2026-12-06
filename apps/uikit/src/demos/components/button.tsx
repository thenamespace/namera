import { Button } from "@namera-ai/ui/components/ui/button"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Triggers an action. Primary for the main action, secondary for the rest." }

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export default function ButtonDemo() {
  return (
    <div className="grid gap-16">
      <Preview>
        <Button variant="primary" size="lg">Get started</Button>
        <Button size="lg">Learn more</Button>
      </Preview>
      <Preview label="Variants">
        <Button variant="primary">Primary</Button>
        <Button>Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="danger">Delete</Button>
        <Button variant="link">Link</Button>
      </Preview>
      <Preview label="States">
        <Button onClick={() => wait(1500)}>Save changes</Button>
        <Button kbd="⌘K">Search</Button>
        <Button disabled>Disabled</Button>
      </Preview>
    </div>
  )
}
