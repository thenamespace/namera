import {
  Combobox,
  ComboboxChips,
  ComboboxClear,
  ComboboxContent,
  ComboboxControl,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemText,
  ComboboxLabel,
  ComboboxList,
  ComboboxStatus,
  ComboboxTrigger,
  ComboboxValueChips
} from "@namera-ai/ui/components/ui/combobox"
import { ListItemMeta } from "@namera-ai/ui/components/ui/select"
import { type AsyncOptionsContext, useAsyncOptions } from "@namera-ai/ui/hooks/use-async-options"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "An input with a filtered list of options. Type to narrow, Enter to pick." }

const frameworks = [
  { value: "next", label: "Next.js", name: "React", version: "15.2" },
  { value: "remix", label: "Remix", name: "React", version: "2.16" },
  { value: "astro", label: "Astro", name: "Islands", version: "5.4" },
  { value: "nuxt", label: "Nuxt", name: "Vue", version: "3.16" },
  { value: "sveltekit", label: "SvelteKit", name: "Svelte", version: "2.20" }
]

const countries = [
  { value: "us", label: "United States", code: "US" },
  { value: "gb", label: "United Kingdom", code: "GB" },
  { value: "de", label: "Germany", code: "DE" },
  { value: "jp", label: "Japan", code: "JP" },
  { value: "br", label: "Brazil", code: "BR" }
]

interface Person {
  readonly value: string
  readonly label: string
  readonly email: string
}

const people: ReadonlyArray<Person> = [
  { value: "olivia", label: "Olivia Martin", email: "olivia@example.com" },
  { value: "jackson", label: "Jackson Lee", email: "jackson@example.com" },
  { value: "isabella", label: "Isabella Nguyen", email: "isabella@example.com" },
  { value: "william", label: "William Kim", email: "will@example.com" }
]

// Stands in for a search API: answers after a short delay and stops when the query changes.
const searchPeople = (query: string, { signal }: AsyncOptionsContext) =>
  new Promise<Array<Person>>((resolve, reject) => {
    const timer = setTimeout(() => {
      const needle = query.trim().toLowerCase()
      resolve(
        people.filter((person) => person.label.toLowerCase().includes(needle) || person.email.includes(needle))
      )
    }, 400)
    signal.addEventListener("abort", () => {
      clearTimeout(timer)
      reject(signal.reason)
    })
  })

function PeopleSearch() {
  const results = useAsyncOptions(searchPeople, { debounce: 200, immediate: true })
  return (
    <Combobox
      items={results.items}
      filter={false}
      status={results.status}
      onQueryChange={(query) => results.setQuery(query)}
    >
      <div className="grid w-80 gap-2">
        <ComboboxLabel>Person</ComboboxLabel>
        <ComboboxControl>
          <ComboboxInput placeholder="Search people" />
          <ComboboxTrigger aria-label="Show people" />
        </ComboboxControl>
      </div>
      <ComboboxContent>
        <ComboboxStatus>
          {(state) => (state.loading ? "Searching…" : `${state.count} ${state.count === 1 ? "person" : "people"}`)}
        </ComboboxStatus>
        <ComboboxEmpty>
          {(state) => (state.empty && !state.loading ? `No one matches “${state.query}”.` : null)}
        </ComboboxEmpty>
        <ComboboxList>
          {(state) =>
            (state.items as Array<Person>).map((person) => (
              <ComboboxItem key={person.value} value={person.value} label={person.label}>
                {person.label}
                <ListItemMeta>{person.email}</ListItemMeta>
              </ComboboxItem>
            ))}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}

export default function ComboboxDemo() {
  return (
    <div className="grid gap-16">
      <Preview className="items-start">
        <Combobox items={frameworks} defaultValue="next">
          <div className="grid w-80 gap-2">
            <ComboboxLabel>Framework</ComboboxLabel>
            <ComboboxControl>
              <ComboboxInput placeholder="Search frameworks" />
              <ComboboxClear aria-label="Clear framework" />
              <ComboboxTrigger aria-label="Show frameworks" />
            </ComboboxControl>
          </div>
          <ComboboxContent>
            <ComboboxEmpty>No framework found.</ComboboxEmpty>
            <ComboboxList>
              {frameworks.map((framework) => (
                <ComboboxItem
                  key={framework.value}
                  value={framework.value}
                  label={framework.label}
                  keywords={[framework.name]}
                >
                  <span className="flex min-w-0 items-baseline gap-2">
                    <ComboboxItemText />
                    <span className="truncate text-[12.5px] text-fg-4">{framework.name}</span>
                  </span>
                  <ListItemMeta>{framework.version}</ListItemMeta>
                </ComboboxItem>
              ))}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </Preview>
      <Preview label="Multiple" className="items-start">
        <Combobox items={countries} multiple defaultValue={["us", "de"]}>
          <div className="grid w-96 gap-2">
            <ComboboxLabel>Countries</ComboboxLabel>
            <ComboboxControl>
              <ComboboxChips>
                <ComboboxValueChips />
                <ComboboxInput placeholder="Add a country…" />
              </ComboboxChips>
              <ComboboxTrigger aria-label="Show countries" />
            </ComboboxControl>
          </div>
          <ComboboxContent>
            <ComboboxEmpty>No country matches.</ComboboxEmpty>
            <ComboboxList>
              {countries.map((country) => (
                <ComboboxItem key={country.value} value={country.value} label={country.label}>
                  <ComboboxItemText />
                  <ListItemMeta>{country.code}</ListItemMeta>
                </ComboboxItem>
              ))}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </Preview>
      <Preview label="Async search" className="items-start">
        <PeopleSearch />
      </Preview>
    </div>
  )
}
