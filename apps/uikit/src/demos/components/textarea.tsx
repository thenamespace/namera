import { Field, FieldDescription, FieldLabel } from "@namera-ai/ui/components/ui/field"
import { Textarea } from "@namera-ai/ui/components/ui/textarea"
import { useState } from "react"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Multi-line text that grows with what you type, then scrolls." }

export default function TextareaDemo() {
  const [note, setNote] = useState("Rebalance into USDC when ETH drops 5% in an hour.")
  return (
    <div className="grid gap-6">
      <Preview>
        <Field className="w-96">
          <FieldLabel>Instructions for trader.agent</FieldLabel>
          <Textarea value={note} onValueChange={setNote} maxLength={280} placeholder="What should the agent do?" />
          <FieldDescription>{note.length} / 280 · grows as you type</FieldDescription>
        </Field>
      </Preview>
      <Preview label="States" className="grid justify-center">
        <div className="grid w-96 gap-3">
          <Textarea placeholder="Default" />
          <Textarea disabled placeholder="Disabled" />
          <Textarea invalid defaultValue="Spend everything." />
        </div>
      </Preview>
    </div>
  )
}
