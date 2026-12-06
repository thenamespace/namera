import { Field, FieldDescription, FieldError, FieldLabel } from "@namera-ai/ui/components/ui/field"
import {
  ListItemMeta,
  Select,
  SelectContent,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue
} from "@namera-ai/ui/components/ui/select"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "A glass list that opens from its trigger. Items light up like the ⌘K palette." }

const chains = [
  { value: "base", label: "Base", id: 8453 },
  { value: "sepolia", label: "Sepolia", id: 11155111 },
  { value: "base-sepolia", label: "Base Sepolia", id: 84532 },
  { value: "arbitrum-sepolia", label: "Arbitrum Sepolia", id: 421614 },
  { value: "op-sepolia", label: "OP Sepolia", id: 11155420 }
]

function ChainSelect(
  { size, defaultValue, disabled, label = "Chain" }: {
    readonly size?: "sm" | "md" | "lg"
    readonly defaultValue?: string
    readonly disabled?: boolean
    readonly label?: string
  }
) {
  return (
    <Select
      items={chains}
      placeholder="Select a chain"
      {...(defaultValue === undefined ? {} : { defaultValue })}
      {...(disabled === undefined ? {} : { disabled })}
    >
      <SelectTrigger aria-label={label} {...(size === undefined ? {} : { size })}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectGroupLabel>Mainnet</SelectGroupLabel>
          <SelectItem value="base">
            Base<ListItemMeta>8453</ListItemMeta>
          </SelectItem>
        </SelectGroup>
        <SelectSeparator />
        <SelectGroup>
          <SelectGroupLabel>Testnets</SelectGroupLabel>
          {chains.slice(1).map((chain) => (
            <SelectItem key={chain.value} value={chain.value}>
              {chain.label}
              <ListItemMeta>{chain.id}</ListItemMeta>
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}

export default function SelectDemo() {
  return (
    <div className="grid gap-6">
      <Preview className="min-h-80 items-start">
        <Field className="w-72">
          <FieldLabel>Network</FieldLabel>
          <ChainSelect defaultValue="base" />
          <FieldDescription>Revoke still runs on every chain.</FieldDescription>
        </Field>
      </Preview>
      <Preview label="States" className="items-start gap-6">
        <div className="w-56">
          <ChainSelect />
        </div>
        <div className="w-56">
          <ChainSelect defaultValue="sepolia" disabled />
        </div>
        <Field invalid className="w-56">
          <ChainSelect />
          <FieldError match>Choose where the session lives.</FieldError>
        </Field>
      </Preview>
      <Preview label="Sizes" className="grid justify-center">
        <div className="grid w-60 gap-3">
          <ChainSelect size="sm" defaultValue="base-sepolia" label="Small" />
          <ChainSelect defaultValue="base" label="Medium" />
          <ChainSelect size="lg" defaultValue="op-sepolia" label="Large" />
        </div>
      </Preview>
    </div>
  )
}
