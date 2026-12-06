import { Button } from "../../src/components/ui/button.tsx"

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export default function ButtonDemo() {
  return (
    <div className="grid gap-8">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="primary" size="lg">Get started</Button>
        <Button size="lg">Read the docs</Button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="primary">Approve</Button>
        <Button>Review grant</Button>
        <Button variant="outline">Export</Button>
        <Button variant="ghost">Cancel</Button>
        <Button variant="danger">Revoke</Button>
        <Button variant="link">View policy</Button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm">Small</Button>
        <Button onClick={() => wait(1500)}>Sign</Button>
        <Button kbd="⌘K">Search</Button>
        <Button disabled>Disabled</Button>
      </div>
    </div>
  )
}
