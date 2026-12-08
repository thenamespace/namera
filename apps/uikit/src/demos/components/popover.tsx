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

export const meta = { description: "A small panel beside its trigger, for a quick edit or a closer look." }

export default function PopoverDemo() {
  const [guests, setGuests] = useState(2)
  return (
    <div className="grid gap-16">
      <Preview>
        <Popover>
          <PopoverTrigger render={<Button variant="outline" />}>{guests} guests</PopoverTrigger>
          <PopoverContent className="w-[260px]">
            <PopoverArrow />
            <PopoverHeader>
              <PopoverTitle>Guests</PopoverTitle>
              <PopoverDescription>How many people are joining?</PopoverDescription>
            </PopoverHeader>
            <div className="grid grid-cols-[36px_1fr_36px] items-center gap-2">
              <Button size="icon-sm" aria-label="Decrease" onClick={() => setGuests((v) => Math.max(1, v - 1))}>
                −
              </Button>
              <output className="text-center text-[30px] tracking-[-0.04em] text-fg-1">{guests}</output>
              <Button size="icon-sm" aria-label="Increase" onClick={() => setGuests((v) => v + 1)}>+</Button>
            </div>
            <PopoverClose render={<Button variant="primary" size="sm" />}>Done</PopoverClose>
          </PopoverContent>
        </Popover>
      </Preview>
    </div>
  )
}
