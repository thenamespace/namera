import { ScrollArea, ScrollAreaScrollToEnd } from "@namera-ai/ui/components/ui/scroll-area"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Native scrolling with thin scrollbars that show on hover, and edges that fade." }

const TAGS = Array.from({ length: 40 }, (_, i) => ({
  id: i,
  name: `v1.2.0-beta.${40 - i}`,
  date: `Mar ${(i % 28) + 1}`,
  failed: i % 9 === 4
}))
const ARTWORKS = [
  "Ornella Binni",
  "Tom Byrom",
  "Vladimir Malyavko",
  "Sarah Dorweiler",
  "Pawel Czerwinski",
  "Rodion Kutsaev",
  "Simon Lee",
  "Joel Filipe"
]

export default function ScrollAreaDemo() {
  return (
    <div className="grid gap-16">
      <Preview label="Vertical · fades, jump to latest" className="grid grid-cols-2 gap-6">
        <ScrollArea
          label="Tags"
          fade
          className="h-72"
          overlay={<ScrollAreaScrollToEnd>Latest</ScrollAreaScrollToEnd>}
        >
          <ul className="m-0 grid list-none p-2">
            {TAGS.map((tag) => (
              <li
                key={tag.id}
                className="flex items-center justify-between rounded-lg px-3 py-2.5 font-mono text-xs text-fg-2 hover:bg-ink-2"
              >
                <span>{tag.name}</span>
                <span className={tag.failed ? "text-deny" : "text-fg-3"}>{tag.failed ? "failed" : tag.date}</span>
              </li>
            ))}
          </ul>
        </ScrollArea>
        <ScrollArea label="Artworks" orientation="horizontal" fade className="self-start">
          <div className="flex w-max gap-3 p-4">
            {ARTWORKS.map((artist) => (
              <div
                key={artist}
                className="grid h-24 w-40 content-end rounded-xl bg-ink-2 p-3 text-sm text-fg-1 shadow-hairline"
              >
                Photo
                <span className="text-xs text-fg-3">by {artist}</span>
              </div>
            ))}
          </div>
        </ScrollArea>
      </Preview>
    </div>
  )
}
