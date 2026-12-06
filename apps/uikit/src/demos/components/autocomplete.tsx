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
import { ExpiryIcon, SearchIcon, UserIcon } from "@namera-ai/ui/icons/set"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "A text input that suggests matches as you type. The value is still free text." }

const people = [
  { name: "Olivia Martin", email: "olivia@example.com" },
  { name: "Jackson Lee", email: "jackson@example.com" },
  { name: "Isabella Nguyen", email: "isabella@example.com" },
  { name: "William Kim", email: "will@example.com" }
]

export default function AutocompleteDemo() {
  return (
    <div className="grid gap-16">
      <Preview className="items-start">
        <Autocomplete>
          <div className="grid w-96 gap-2">
            <AutocompleteLabel>Assignee</AutocompleteLabel>
            <AutocompleteControl>
              <Icon icon={SearchIcon} size={15} />
              <AutocompleteInput placeholder="Search people" />
              <AutocompleteClear aria-label="Clear assignee" />
            </AutocompleteControl>
          </div>
          <AutocompleteContent>
            <AutocompleteEmpty>No one found. Press Enter to use the text as typed.</AutocompleteEmpty>
            <AutocompleteList>
              <AutocompleteGroup>
                <AutocompleteGroupLabel>Team</AutocompleteGroupLabel>
                {people.map((person) => (
                  <AutocompleteItem key={person.name} value={person.name}>
                    <Icon icon={UserIcon} size={15} className="text-fg-3" />
                    <AutocompleteItemText />
                    <ListItemMeta>{person.email}</ListItemMeta>
                  </AutocompleteItem>
                ))}
              </AutocompleteGroup>
              <AutocompleteGroup>
                <AutocompleteGroupLabel>Recent</AutocompleteGroupLabel>
                <AutocompleteItem value="Sofia Davis">
                  <Icon icon={ExpiryIcon} size={15} className="text-fg-3" />
                  <AutocompleteItemText />
                  <ListItemMeta>2h ago</ListItemMeta>
                </AutocompleteItem>
              </AutocompleteGroup>
            </AutocompleteList>
          </AutocompleteContent>
        </Autocomplete>
      </Preview>
      <Preview label="Disabled">
        <Autocomplete disabled defaultValue="Olivia Martin">
          <AutocompleteControl className="w-96">
            <Icon icon={UserIcon} size={15} />
            <AutocompleteInput aria-label="Assignee" />
          </AutocompleteControl>
        </Autocomplete>
      </Preview>
    </div>
  )
}
