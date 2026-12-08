import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "@namera-ai/ui/components/ui/accordion"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Stacked headings that each reveal a section of content." }

const FAQ = [
  ["Is it accessible?", "Yes. It follows the WAI-ARIA pattern for disclosure and supports the keyboard."],
  ["Is it styled?", "Yes. It comes with default styles that match the other components."],
  ["Is it animated?", "Yes. Panels open and close with a height transition, and respect reduced motion."]
]

export default function AccordionDemo() {
  return (
    <div className="grid gap-16">
      <Preview label="List">
        <Accordion defaultValue={["0"]} className="w-full max-w-xl">
          {FAQ.map(([q, a], index) => (
            <AccordionItem key={q} value={String(index)}>
              <AccordionTrigger>{q}</AccordionTrigger>
              <AccordionPanel>{a}</AccordionPanel>
            </AccordionItem>
          ))}
        </Accordion>
      </Preview>
      <Preview label="Card">
        <Accordion variant="card" className="w-full max-w-xl">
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
