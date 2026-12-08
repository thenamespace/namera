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
  description: "A list of options that stays in view, for one choice or several. Arrow keys and typeahead."
}

const FRAMEWORKS = [
  { value: "next", name: "Next.js", note: "React framework" },
  { value: "remix", name: "Remix", note: "Web standards" },
  { value: "astro", name: "Astro", note: "Content sites" },
  { value: "nuxt", name: "Nuxt", note: "Vue framework" },
  { value: "sveltekit", name: "SvelteKit", note: "Svelte framework" }
]

const GROUPS = [
  { label: "Fruits", items: ["Apple", "Banana", "Blueberry"] },
  { label: "Vegetables", items: ["Carrot", "Spinach"] }
]

export default function ListboxDemo() {
  return (
    <div className="grid gap-16">
      <Preview label="Single · multiple with groups" className="items-start gap-6">
        <Listbox aria-label="Framework" defaultValue="next">
          {FRAMEWORKS.map((framework) => (
            <ListboxItem key={framework.value} value={framework.value} label={framework.name}>
              <ListboxItemText title={framework.name} description={framework.note} />
              <ListboxItemIndicator />
            </ListboxItem>
          ))}
        </Listbox>
        <Listbox aria-label="Groceries" multiple defaultValue={["Apple", "Carrot"]}>
          {GROUPS.map((group, index) => (
            <Fragment key={group.label}>
              {index > 0 && <ListboxSeparator />}
              <ListboxGroup>
                <ListboxGroupLabel>{group.label}</ListboxGroupLabel>
                {group.items.map((item) => (
                  <ListboxItem key={item} value={item} disabled={item === "Blueberry"}>
                    {item}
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
