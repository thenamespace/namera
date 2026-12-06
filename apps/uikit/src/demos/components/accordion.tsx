import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "@namera-ai/ui/components/ui/accordion"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Questions that open in place, with the height animating on a swift curve." }

const FAQ = [
  [
    "Can I revoke a session on every chain at once?",
    "Yes. Revoke sends one transaction per chain the session is enabled on, and shows each as it lands."
  ],
  [
    "Where do session keys live?",
    "With the agent. Namera never holds a key; the account's owner signs the grant once."
  ],
  [
    "What happens to a call the policy doesn't allow?",
    "The validator rejects it on-chain. Activity shows it as denied, with the rule that stopped it."
  ]
]

export default function AccordionDemo() {
  return (
    <div className="grid gap-6">
      <Preview label="List" className="block">
        <Accordion defaultValue={["0"]}>
          {FAQ.map(([q, a], index) => (
            <AccordionItem key={q} value={String(index)}>
              <AccordionTrigger>{q}</AccordionTrigger>
              <AccordionPanel>{a}</AccordionPanel>
            </AccordionItem>
          ))}
        </Accordion>
      </Preview>
      <Preview label="Card" className="block">
        <Accordion variant="card">
          {FAQ.map(([q, a], index) => (
            <AccordionItem key={q} value={String(index)}>
              <AccordionTrigger>{q}</AccordionTrigger>
              <AccordionPanel>{a}</AccordionPanel>
            </AccordionItem>
          ))}
        </Accordion>
      </Preview>
    </div>
  )
}
