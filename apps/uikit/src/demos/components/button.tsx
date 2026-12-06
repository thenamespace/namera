import { Button } from "@namera-ai/ui/components/ui/button"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Lit metal for the one action that matters. Glass for everything else." }

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export default function ButtonDemo() {
  return (
    <div className="grid gap-6">
      <Preview>
        <Button variant="primary" size="lg">Get started</Button>
        <Button size="lg">Read the docs</Button>
      </Preview>
      <Preview label="Variants">
        <Button variant="primary">Approve</Button>
        <Button>Review grant</Button>
        <Button variant="outline">Export</Button>
        <Button variant="ghost">Cancel</Button>
        <Button variant="danger">Revoke</Button>
        <Button variant="link">View policy</Button>
      </Preview>
      <Preview label="States">
        <Button onClick={() => wait(1500)}>Sign</Button>
        <Button kbd="⌘K">Search</Button>
        <Button disabled>Disabled</Button>
      </Preview>
    </div>
  )
}
