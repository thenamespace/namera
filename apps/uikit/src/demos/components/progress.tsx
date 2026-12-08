import { ProgressBar } from "@namera-ai/ui/components/ui/progress"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "Shows how far a task has got: a bar that turns green when done, and a sweep when the length is unknown."
}

const FILES = [["photo-01.jpg", 100], ["photo-02.jpg", 100], ["video.mp4", 64], ["slides.pdf", 12], [
  "notes.txt",
  0
]] as const

export default function ProgressDemo() {
  return (
    <div className="grid gap-16">
      <Preview label="Uploading five files">
        <div className="grid w-full max-w-md gap-5">
          {FILES.map(([file, value]) => <ProgressBar key={file} label={file} value={value} size={4} />)}
        </div>
      </Preview>
      <Preview label="Indeterminate · failed">
        <div className="grid w-full max-w-md gap-5">
          <ProgressBar label="Preparing download" value={null} showValue={false} />
          <ProgressBar label="archive.zip · upload failed" value={40} tone="deny" />
        </div>
      </Preview>
    </div>
  )
}
