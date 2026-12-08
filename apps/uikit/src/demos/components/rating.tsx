import { Rating } from "@namera-ai/ui/components/ui/rating"
import { useState } from "react"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "A star score. Supports half steps and read-only averages."
}

export default function RatingDemo() {
  const [score, setScore] = useState<number | null>(4)
  return (
    <div className="grid gap-16">
      <Preview className="flex-col items-start">
        <span className="font-sans text-[13px] font-medium text-fg-2">How was your stay?</span>
        <Rating aria-label="Rating" value={score} onValueChange={setScore} deselectable />
        <span className="font-sans text-[12.5px] text-fg-3">{score === null ? "Not rated" : `${score} of 5`}</span>
      </Preview>
      <Preview label="Variants" className="flex-col items-start">
        <Rating aria-label="Half steps" step={0.5} defaultValue={3.5} />
        <Rating
          aria-label="Average 4.2 of 5"
          readOnly
          value={4.2}
          getValueLabel={(value, max) => `${value} of ${max}`}
        />
        <Rating aria-label="Small" size="sm" defaultValue={3} />
        <Rating aria-label="Disabled" disabled defaultValue={2} />
      </Preview>
    </div>
  )
}
