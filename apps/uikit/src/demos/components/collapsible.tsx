import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@namera-ai/ui/components/ui/collapsible"
import { Icon } from "@namera-ai/ui/icons/icon"
import { ChevronDownIcon } from "@namera-ai/ui/icons/set"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Shows and hides one panel of content." }

export default function CollapsibleDemo() {
  return (
    <div className="grid gap-16">
      <Preview>
        <Collapsible className="grid w-[min(460px,100%)] gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[13px] text-fg-1">@olivia starred 3 repositories</span>
            <CollapsibleTrigger>
              Show all<Icon icon={ChevronDownIcon} />
            </CollapsibleTrigger>
          </div>
          <CollapsiblePanel>
            <ul className="m-0 grid list-none gap-2 p-0">
              {["radix-ui/primitives", "tailwindlabs/tailwindcss", "vercel/next.js"].map((repo) => (
                <li
                  key={repo}
                  className="rounded-[10px] bg-ink-1 px-3 py-2.5 font-mono text-[12.5px] text-fg-2 shadow-hairline"
                >
                  {repo}
                </li>
              ))}
            </ul>
          </CollapsiblePanel>
        </Collapsible>
      </Preview>
    </div>
  )
}
