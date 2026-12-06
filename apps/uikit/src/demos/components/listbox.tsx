import {
  Listbox,
  ListboxGroup,
  ListboxGroupLabel,
  ListboxItem,
  ListboxItemIndicator,
  ListboxItemText,
  ListboxSeparator
} from "@namera-ai/ui/components/ui/listbox"
import { Fragment } from "react"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "Choices that stay in view: one chain, several agents, a period. Arrow keys and typeahead."
}

const CHAINS = [
  { value: "base", name: "Base", id: "8453" },
  { value: "sepolia", name: "Sepolia", id: "11155111" },
  { value: "base-sepolia", name: "Base Sepolia", id: "84532" },
  { value: "arb-sepolia", name: "Arbitrum Sepolia", id: "421614" },
  { value: "op-sepolia", name: "OP Sepolia", id: "11155420" }
]

const GROUPS = [
  { label: "Trading", agents: ["trader", "rebalancer", "dca-bot"] },
  { label: "Operations", agents: ["payroll", "checkout-bot"] }
]

export default function ListboxDemo() {
  return (
    <div className="grid gap-6">
      <Preview label="Single · multiple with groups" className="items-start gap-6">
        <Listbox aria-label="Chain" defaultValue="base">
          {CHAINS.map((chain) => (
            <ListboxItem key={chain.value} value={chain.value} label={chain.name}>
              <ListboxItemText title={chain.name} description={`chain ${chain.id}`} />
              <ListboxItemIndicator />
            </ListboxItem>
          ))}
        </Listbox>
        <Listbox aria-label="Agents" multiple defaultValue={["trader", "payroll"]}>
          {GROUPS.map((group, index) => (
            <Fragment key={group.label}>
              {index > 0 && <ListboxSeparator />}
              <ListboxGroup>
                <ListboxGroupLabel>{group.label}</ListboxGroupLabel>
                {group.agents.map((agent) => (
                  <ListboxItem key={agent} value={agent} disabled={agent === "dca-bot"}>
                    {agent}
                    <ListboxItemIndicator checkbox />
                  </ListboxItem>
                ))}
              </ListboxGroup>
            </Fragment>
          ))}
        </Listbox>
      </Preview>
      <Preview label="Horizontal">
        <Listbox aria-label="Period" orientation="horizontal" defaultValue="day">
          {["hour", "day", "week", "month"].map((period) => (
            <ListboxItem key={period} value={period}>per {period}</ListboxItem>
          ))}
        </Listbox>
      </Preview>
    </div>
  )
}
