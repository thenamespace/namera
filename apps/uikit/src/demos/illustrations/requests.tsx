import { RequestFlow } from "@namera-ai/ui/illustrations/request-flow"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "An agent asks for access and its owner approves it with a passkey." }

export default function RequestsDemo() {
  return (
    <Preview className="block">
      <RequestFlow />
    </Preview>
  )
}
