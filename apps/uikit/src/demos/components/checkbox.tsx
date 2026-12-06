import { Checkbox, CheckboxGroup } from "@namera-ai/ui/components/ui/checkbox"
import { Label } from "@namera-ai/ui/components/ui/label"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "Lit metal when checked; the tick draws itself in. Groups get a parent with mixed state."
}

const chains = [
  { value: "base", label: "Base" },
  { value: "base-sepolia", label: "Base Sepolia" },
  { value: "arbitrum-sepolia", label: "Arbitrum Sepolia" },
  { value: "op-sepolia", label: "OP Sepolia" }
]

export default function CheckboxDemo() {
  return (
    <div className="grid gap-6">
      <Preview>
        <CheckboxGroup
          aria-label="Chains"
          defaultValue={["base", "op-sepolia"]}
          allValues={chains.map((chain) => chain.value)}
        >
          <Label>
            <Checkbox parent />
            All chains
          </Label>
          <div className="grid gap-3 ps-7">
            {chains.map((chain) => (
              <Label key={chain.value}>
                <Checkbox value={chain.value} />
                {chain.label}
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
