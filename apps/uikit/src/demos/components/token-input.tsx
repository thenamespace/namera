import { Field, FieldDescription, FieldLabel } from "@namera-ai/ui/components/ui/field"
import { ListItemMeta } from "@namera-ai/ui/components/ui/select"
import {
  TokenInput,
  TokenInputEditor,
  TokenInputMenu,
  TokenInputMenuContent,
  TokenInputMenuEmpty,
  TokenInputMenuItem,
  TokenInputMenuList,
  TokenInputToken,
  TokenInputTokenRemove
} from "@namera-ai/ui/components/ui/token-input"
import { useState } from "react"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Text with chips inside. Each chip moves, copies and deletes as one piece." }

const contracts = [
  { value: "0x833589fcd6edb6e08f4c7c32d4f71b54bda02913", label: "USDC", address: "0x8335…2913" },
  { value: "0x2626664c2603336e57b271c5c0b26f421741e481", label: "Uniswap Router", address: "0x2626…e481" },
  { value: "0xa238dd80c259a72e81d7e4664a9801593f98d1c5", label: "Aave Pool", address: "0xa238…d1c5" },
  { value: "0x4200000000000000000000000000000000000006", label: "WETH", address: "0x4200…0006" }
]
const contractByValue = new Map(contracts.map((contract) => [contract.value, contract]))

const contract = (index: number, status?: "pending" | "unresolved") => ({
  type: "contract",
  value: contracts[index]!.value,
  label: contracts[index]!.label,
  ...(status === undefined ? {} : { status })
})

function Chip({ label, value }: { readonly label: string; readonly value: string }) {
  return (
    <TokenInputToken>
      {label}
      <span className="text-fg-3">{contractByValue.get(value)?.address}</span>
      <TokenInputTokenRemove />
    </TokenInputToken>
  )
}

function AllowedContracts() {
  const [count, setCount] = useState(2)
  return (
    <Field className="w-full max-w-lg">
      <FieldLabel>Allowed contracts</FieldLabel>
      <TokenInput
        defaultValue={[contract(0), " ", contract(1), " "]}
        onValueChange={(value) => setCount(value.filter((part) => typeof part !== "string").length)}
        renderToken={(token) => <Chip label={token.label} value={token.value} />}
      >
        <TokenInputEditor placeholder="Type @ to add a contract…" />
        <TokenInputMenu triggers={[{ char: "@", type: "contract", items: contracts }]}>
          <TokenInputMenuContent>
            <TokenInputMenuEmpty>No known contract. Paste the address.</TokenInputMenuEmpty>
            <TokenInputMenuList>
              {contracts.map((entry) => (
                <TokenInputMenuItem key={entry.value} value={entry.value} label={entry.label}>
                  {entry.label}
                  <ListItemMeta>{entry.address}</ListItemMeta>
                </TokenInputMenuItem>
              ))}
            </TokenInputMenuList>
          </TokenInputMenuContent>
        </TokenInputMenu>
      </TokenInput>
      <FieldDescription>{count} allowed. Every other target is denied.</FieldDescription>
    </Field>
  )
}

export default function TokenInputDemo() {
  return (
    <div className="grid gap-6">
      <Preview className="min-h-80">
        <AllowedContracts />
      </Preview>
      <Preview
        label="Pending · needs review · disabled"
        className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))]"
      >
        <TokenInput
          defaultValue={[contract(3, "pending"), " "]}
          renderToken={(token) => <Chip label={token.label} value={token.value} />}
        >
          <TokenInputEditor aria-label="Contracts" />
        </TokenInput>
        <TokenInput
          defaultValue={[contract(2, "unresolved"), " "]}
          renderToken={(token) => <Chip label={token.label} value={token.value} />}
        >
          <TokenInputEditor aria-label="Contracts" />
        </TokenInput>
        <TokenInput
          disabled
          defaultValue={[contract(0), " "]}
          renderToken={(token) => <Chip label={token.label} value={token.value} />}
        >
          <TokenInputEditor aria-label="Contracts" />
        </TokenInput>
      </Preview>
    </div>
  )
}
