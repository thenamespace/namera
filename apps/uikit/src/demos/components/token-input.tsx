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

export const meta = {
  description: "Text with chips inside, such as mentions. Each chip moves, copies and deletes as one piece."
}

const people = [
  { value: "olivia", label: "Olivia Martin", handle: "@olivia" },
  { value: "jackson", label: "Jackson Lee", handle: "@jackson" },
  { value: "isabella", label: "Isabella Nguyen", handle: "@isabella" },
  { value: "william", label: "William Kim", handle: "@will" }
]
const personByValue = new Map(people.map((person) => [person.value, person]))

const person = (index: number, status?: "pending" | "unresolved") => ({
  type: "person",
  value: people[index]!.value,
  label: people[index]!.label,
  ...(status === undefined ? {} : { status })
})

function Chip({ label, value }: { readonly label: string; readonly value: string }) {
  return (
    <TokenInputToken>
      {label}
      <span className="text-fg-3">{personByValue.get(value)?.handle}</span>
      <TokenInputTokenRemove />
    </TokenInputToken>
  )
}

function Recipients() {
  const [count, setCount] = useState(2)
  return (
    <Field className="w-full max-w-lg">
      <FieldLabel>To</FieldLabel>
      <TokenInput
        defaultValue={[person(0), " ", person(1), " "]}
        onValueChange={(value) => setCount(value.filter((part) => typeof part !== "string").length)}
        renderToken={(token) => <Chip label={token.label} value={token.value} />}
      >
        <TokenInputEditor placeholder="Type @ to mention someone…" />
        <TokenInputMenu triggers={[{ char: "@", type: "person", items: people }]}>
          <TokenInputMenuContent>
            <TokenInputMenuEmpty>No one found.</TokenInputMenuEmpty>
            <TokenInputMenuList>
              {people.map((entry) => (
                <TokenInputMenuItem key={entry.value} value={entry.value} label={entry.label}>
                  {entry.label}
                  <ListItemMeta>{entry.handle}</ListItemMeta>
                </TokenInputMenuItem>
              ))}
            </TokenInputMenuList>
          </TokenInputMenuContent>
        </TokenInputMenu>
      </TokenInput>
      <FieldDescription>{count} recipients.</FieldDescription>
    </Field>
  )
}

export default function TokenInputDemo() {
  return (
    <div className="grid gap-16">
      <Preview>
        <Recipients />
      </Preview>
      <Preview
        label="Pending · needs review · disabled"
        className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))]"
      >
        <TokenInput
          defaultValue={[person(3, "pending"), " "]}
          renderToken={(token) => <Chip label={token.label} value={token.value} />}
        >
          <TokenInputEditor aria-label="Recipients" />
        </TokenInput>
        <TokenInput
          defaultValue={[person(2, "unresolved"), " "]}
          renderToken={(token) => <Chip label={token.label} value={token.value} />}
        >
          <TokenInputEditor aria-label="Recipients" />
        </TokenInput>
        <TokenInput
          disabled
          defaultValue={[person(0), " "]}
          renderToken={(token) => <Chip label={token.label} value={token.value} />}
        >
          <TokenInputEditor aria-label="Recipients" />
        </TokenInput>
      </Preview>
    </div>
  )
}
