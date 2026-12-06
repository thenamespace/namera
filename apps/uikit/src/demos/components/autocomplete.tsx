import {
  Autocomplete,
  AutocompleteClear,
  AutocompleteContent,
  AutocompleteControl,
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteGroupLabel,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteItemText,
  AutocompleteLabel,
  AutocompleteList
} from "@namera-ai/ui/components/ui/autocomplete"
import { ListItemMeta } from "@namera-ai/ui/components/ui/select"
import { Icon } from "@namera-ai/ui/icons/icon"
import { ExpiryIcon, WalletIcon } from "@namera-ai/ui/icons/set"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Suggests as you type; the value is still the text. For addresses and names." }

const saved = [
  { name: "payroll.namera.eth", address: "0x19bd…04a2" },
  { name: "treasury.base.eth", address: "0xa91e…7d22" },
  { name: "ops-vault.eth", address: "0x4f2a…19c0" }
]

export default function AutocompleteDemo() {
  return (
    <div className="grid gap-6">
      <Preview className="min-h-96 items-start">
        <Autocomplete>
          <div className="grid w-96 gap-2">
            <AutocompleteLabel>Recipient</AutocompleteLabel>
            <AutocompleteControl>
              <Icon icon={WalletIcon} size={15} />
              <AutocompleteInput
                placeholder="ENS name or 0x address"
                spellCheck={false}
                className="font-mono text-[13px]"
              />
              <AutocompleteClear aria-label="Clear recipient" />
            </AutocompleteControl>
          </div>
          <AutocompleteContent>
            <AutocompleteEmpty>Any address works. It's checked against the policy on send.</AutocompleteEmpty>
            <AutocompleteList>
              <AutocompleteGroup>
                <AutocompleteGroupLabel>Saved</AutocompleteGroupLabel>
                {saved.map((entry) => (
                  <AutocompleteItem key={entry.name} value={entry.name}>
                    <Icon icon={WalletIcon} size={15} className="text-fg-3" />
                    <AutocompleteItemText />
                    <ListItemMeta>{entry.address}</ListItemMeta>
                  </AutocompleteItem>
                ))}
              </AutocompleteGroup>
              <AutocompleteGroup>
                <AutocompleteGroupLabel>Recent</AutocompleteGroupLabel>
                <AutocompleteItem value="0x7a3f9e2b41d8a06c5be2f1c3d9a40e17bb2fc91e">
                  <Icon icon={ExpiryIcon} size={15} className="text-fg-3" />
                  <AutocompleteItemText className="font-mono text-[12.5px]" />
                  <ListItemMeta>2h ago</ListItemMeta>
                </AutocompleteItem>
              </AutocompleteGroup>
            </AutocompleteList>
          </AutocompleteContent>
        </Autocomplete>
      </Preview>
      <Preview label="Disabled">
        <Autocomplete disabled defaultValue="payroll.namera.eth">
          <AutocompleteControl className="w-96">
            <Icon icon={WalletIcon} size={15} />
            <AutocompleteInput aria-label="Recipient" className="font-mono text-[13px]" />
          </AutocompleteControl>
        </Autocomplete>
      </Preview>
    </div>
  )
}
