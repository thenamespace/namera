import {
  Carousel,
  CarouselContent,
  CarouselIndicator,
  CarouselIndicatorGroup,
  CarouselItem,
  CarouselNext,
  CarouselPlayToggle,
  CarouselPrevious,
  CarouselProgress,
  CarouselViewport
} from "@namera-ai/ui/components/ui/carousel"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "Slides through content a page at a time: swipe, arrow keys, or let it rotate."
}

const ITEMS = [
  ["Slide 1", "01", "Featured"],
  ["Slide 2", "02", "New"],
  ["Slide 3", "03", "Popular"],
  ["Slide 4", "04", "Sale"],
  ["Slide 5", "05", "Limited"]
] as const

const SLIDES = [
  ["Build faster", "Everything you need to ship your next idea.", "var(--tint-green)"],
  ["Stay in control", "Clear settings and sensible defaults.", "var(--tint-violet)"],
  ["Scale with ease", "From the first user to the millionth.", "var(--tint-blue)"]
] as const

function Tile({ label, size }: { readonly label: string; readonly size: number }) {
  return (
    <span
      className="grid place-items-center rounded-[18px] bg-ink-3 font-sans font-medium tracking-[-0.03em] text-fg-1 shadow-hairline"
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {label}
    </span>
  )
}

export default function CarouselDemo() {
  return (
    <div className="grid gap-16">
      <Preview label="Three per page">
        <Carousel aria-label="Featured items" slidesPerPage="auto">
          <CarouselViewport>
            <CarouselContent>
              {ITEMS.map(([name, id, note]) => (
                <CarouselItem key={id} className="basis-[calc((100%-32px)/3)]">
                  <figure className="m-0 grid justify-items-center gap-3.5 rounded-[20px] bg-ink-1 px-4 pt-[30px] pb-5 shadow-hairline">
                    <Tile label={id} size={56} />
                    <figcaption className="grid justify-items-center gap-1.5">
                      <b className="text-[15px] font-medium text-fg-1">{name}</b>
                      <span className="font-mono text-[12.5px] text-fg-3">{note}</span>
                    </figcaption>
                  </figure>
                </CarouselItem>
              ))}
            </CarouselContent>
          </CarouselViewport>
          <div className="flex items-center justify-between gap-3">
            <CarouselIndicatorGroup>
              {ITEMS.map(([name]) => <CarouselIndicator key={name} aria-label={name} />)}
            </CarouselIndicatorGroup>
            <div className="flex gap-2">
              <CarouselPrevious />
              <CarouselNext />
            </div>
          </div>
        </Carousel>
      </Preview>
      <Preview label="Rotating hero">
        <Carousel aria-label="Highlights" defaultPlaying interval={5000}>
          <CarouselViewport>
            <CarouselContent>
              {SLIDES.map(([title, body, tint], index) => (
                <CarouselItem key={title}>
                  <div
                    className="grid min-h-[260px] grid-cols-[minmax(0,1fr)_auto] items-center gap-6 rounded-[22px] px-11 py-9 shadow-hairline"
                    style={{ background: `color-mix(in srgb, ${tint} 6%, var(--ink-1))` }}
                  >
                    <div>
                      <h3 className="m-0 font-display text-[40px] leading-[1.05] font-normal text-fg-1">{title}</h3>
                      <p className="mt-2.5 max-w-[34ch] text-sm text-fg-3">{body}</p>
                    </div>
                    <Tile label={String(index + 1)} size={120} />
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </CarouselViewport>
          <div className="flex items-center gap-3.5">
            <CarouselPlayToggle />
            <CarouselProgress />
            <CarouselPrevious />
            <CarouselNext />
          </div>
        </Carousel>
      </Preview>
    </div>
  )
}
