import { Field, FieldDescription, FieldLabel } from "@namera-ai/ui/components/ui/field"
import { Textarea } from "@namera-ai/ui/components/ui/textarea"
import { useState } from "react"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Multi-line text that grows with what you type, then scrolls." }

export default function TextareaDemo() {
  const [note, setNote] = useState("I really enjoyed the workshop. More hands-on exercises next time, please.")
  return (
    <div className="grid gap-16">
      <Preview>
        <Field className="w-96">
          <FieldLabel>Feedback</FieldLabel>
          <Textarea value={note} onValueChange={setNote} maxLength={280} placeholder="Tell us what you think" />
          <FieldDescription>{note.length} / 280 · grows as you type</FieldDescription>
        </Field>
      </Preview>
      <Preview label="States" className="grid justify-items-start">
        <div className="grid w-96 gap-3">
          <Textarea placeholder="Default" />
          <Textarea disabled placeholder="Disabled" />
          <Textarea invalid defaultValue="Too short" />
        </div>
      </Preview>
    </div>
  )
}
