import { Button } from "@namera-ai/ui/components/ui/button"
import { toast, Toaster } from "@namera-ai/ui/components/ui/toast"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Brief notifications that stack, spread on hover and can be swiped away." }

const wait = (ms: number, fail = false) =>
  new Promise<void>((resolve, reject) => setTimeout(() => (fail ? reject(new Error("network")) : resolve()), ms))

let attempts = 0

export default function ToastDemo() {
  return (
    <div className="grid gap-16">
      <Toaster />
      <Preview label="Types">
        <Button onClick={() => void toast("Event created", { description: "Sunday, December 3 at 9:00 AM" })}>
          Default
        </Button>
        <Button
          onClick={() => void toast.success("Profile updated", { description: "Your changes have been saved." })}
        >
          Success
        </Button>
        <Button
          onClick={() => void toast.error("Upload failed", { description: "The file is larger than 10 MB." })}
        >
          Error
        </Button>
        <Button
          onClick={() => void toast.warning("Storage almost full", { description: "9.2 of 10 GB used." })}
        >
          Warning
        </Button>
      </Preview>
      <Preview label="Promise and action">
        <Button
          variant="primary"
          onClick={() =>
            void toast.promise(() => wait(1600, attempts++ % 2 === 1), {
              loading: "Publishing…",
              success: { title: "Published", description: "Your post is live." },
              error: { title: "Couldn't publish", description: "The request timed out. Try again." }
            })}
        >
          Publish post
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            void toast("Message archived", {
              description: "Weekly team sync",
              action: { label: "Undo", onAction: () => void toast.success("Message restored") }
            })}
        >
          With undo
        </Button>
      </Preview>
    </div>
  )
}
