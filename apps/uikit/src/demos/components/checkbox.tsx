import { Checkbox, CheckboxGroup } from "@namera-ai/ui/components/ui/checkbox"
import { Label } from "@namera-ai/ui/components/ui/label"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "A box that toggles an option on or off. Groups can have a parent with a mixed state."
}

const toppings = [
  { value: "cheese", label: "Cheese" },
  { value: "mushrooms", label: "Mushrooms" },
  { value: "olives", label: "Olives" },
  { value: "peppers", label: "Peppers" }
]

export default function CheckboxDemo() {
  return (
    <div className="grid gap-16">
      <Preview>
        <CheckboxGroup
          aria-label="Toppings"
          defaultValue={["cheese", "peppers"]}
          allValues={toppings.map((topping) => topping.value)}
        >
          <Label>
            <Checkbox parent />
            All toppings
          </Label>
          <div className="grid gap-3 ps-7">
            {toppings.map((topping) => (
              <Label key={topping.value}>
                <Checkbox value={topping.value} />
                {topping.label}
              </Label>
            ))}
          </div>
        </CheckboxGroup>
      </Preview>
      <Preview label="States" className="gap-8">
        <Label>
          <Checkbox />
          Unchecked
        </Label>
        <Label>
          <Checkbox defaultChecked />
          Checked
        </Label>
        <Label>
          <Checkbox defaultChecked="indeterminate" />
          Mixed
        </Label>
        <Label>
          <Checkbox disabled defaultChecked />
          Disabled
        </Label>
        <Label>
          <Checkbox aria-invalid />
          Invalid
        </Label>
      </Preview>
    </div>
  )
}
