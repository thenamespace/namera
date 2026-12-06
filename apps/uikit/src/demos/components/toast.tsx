import { Button } from "@namera-ai/ui/components/ui/button"
import { toast, Toaster } from "@namera-ai/ui/components/ui/toast"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "A Sonner stack that spreads on hover. Swipe one away, or let it time out." }

const wait = (ms: number, fail = false) =>
  new Promise<void>((resolve, reject) => setTimeout(() => (fail ? reject(new Error("rpc")) : resolve()), ms))

let attempts = 0

export default function ToastDemo() {
  return (
    <div className="grid gap-6">
      <Toaster />
      <Preview label="Types">
        <Button onClick={() => void toast("Grant copied", { description: "Paste it into Grant.toAccount" })}>
          Default
        </Button>
        <Button
          onClick={() => void toast.success("Session created", { description: "research-agent · 50 USDC/day on Base" })}
        >
          Success
        </Button>
        <Button
          onClick={() => void toast.error("Call denied", { description: "approve(0x91c4…0b7e) isn't in the policy" })}
        >
          Error
        </Button>
        <Button
          onClick={() => void toast.warning("Limit nearly used", { description: "46.20 of 50 USDC spent today" })}
        >
          Warning
        </Button>
      </Preview>
      <Preview label="Promise and action">
        <Button
          variant="primary"
          onClick={() =>
            void toast.promise(() => wait(1600, attempts++ % 2 === 1), {
              loading: "Revoking on 4 chains…",
              success: { title: "Revoked on 4 chains", description: "research-agent has no access left" },
              error: { title: "Couldn't revoke on OP Sepolia", description: "The RPC timed out. 3 of 4 done." }
            })}
        >
          Revoke research-agent
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            void toast("Policy removed", {
              description: "Policy.gas on dca-trader",
              action: { label: "Undo", onAction: () => void toast.success("Policy restored") }
            })}
        >
          With undo
        </Button>
      </Preview>
    </div>
  )
}
