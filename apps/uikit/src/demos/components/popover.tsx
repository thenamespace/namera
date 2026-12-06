import { Button } from "@namera-ai/ui/components/ui/button"
import {
  Popover,
  PopoverArrow,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger
} from "@namera-ai/ui/components/ui/popover"
import { useState } from "react"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "A small panel by its trigger, for a quick edit or a closer look." }

export default function PopoverDemo() {
  const [limit, setLimit] = useState(50)
  return (
    <div className="grid gap-6">
      <Preview>
        <Popover>
          <PopoverTrigger render={<Button variant="outline" />}>{limit} USDC / day</PopoverTrigger>
          <PopoverContent className="w-[260px]">
            <PopoverArrow />
            <PopoverHeader>
              <PopoverTitle>Daily spend limit</PopoverTitle>
              <PopoverDescription>Policy.spend resets at midnight UTC.</PopoverDescription>
            </PopoverHeader>
            <div className="grid grid-cols-[36px_1fr_36px] items-center gap-2">
              <Button size="icon-sm" aria-label="Decrease" onClick={() => setLimit((v) => Math.max(10, v - 10))}>
                −
              </Button>
              <output className="text-center text-[30px] tracking-[-0.04em] text-fg-1">{limit}</output>
              <Button size="icon-sm" aria-label="Increase" onClick={() => setLimit((v) => v + 10)}>+</Button>
            </div>
            <PopoverClose render={<Button variant="primary" size="sm" />}>Done</PopoverClose>
          </PopoverContent>
        </Popover>
      </Preview>
    </div>
  )
}
