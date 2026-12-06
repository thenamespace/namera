import { Mark } from "@namera-ai/ui/components/brand/mark"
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
  description: "Slides a page at a time: swipe, arrow keys, or let it rotate. Native scrolling underneath."
}

const CHAINS = [
  ["Base", "8453", "Live"],
  ["Sepolia", "11155111", "Testnet"],
  ["Base Sepolia", "84532", "Testnet"],
  ["Arbitrum Sepolia", "421614", "Testnet"],
  ["OP Sepolia", "11155420", "Testnet"]
] as const

const SLIDES = [
  ["Spend limits", "50 USDC a day. The account refuses the 51st.", "var(--tint-green)"],
  ["Deny by default", "Name the contract and function, or it can't be called.", "var(--tint-violet)"],
  ["Revoke everywhere", "One signature removes the key on every chain.", "var(--tint-red)"]
] as const

export default function CarouselDemo() {
  return (
    <div className="grid gap-6">
      <Preview label="Three per page" className="block p-6">
        <Carousel aria-label="Launch chains" slidesPerPage="auto">
          <CarouselViewport>
            <CarouselContent>
              {CHAINS.map(([name, id, note]) => (
                <CarouselItem key={id} className="basis-[calc((100%-32px)/3)]">
                  <figure className="m-0 grid justify-items-center gap-3.5 rounded-[20px] bg-[radial-gradient(80%_60%_at_50%_40%,rgb(255_255_255/0.03),transparent_70%),var(--ink-2)] px-4 pt-[30px] pb-5 shadow-hairline">
                    <Mark size={48} className="text-fg-1" />
                    <figcaption className="grid justify-items-center gap-1.5">
                      <b className="text-[15px] font-medium text-fg-1">{name}</b>
                      <span className="font-mono text-[12.5px] text-fg-3">{id} · {note}</span>
                    </figcaption>
                  </figure>
                </CarouselItem>
              ))}
            </CarouselContent>
          </CarouselViewport>
          <div className="flex items-center justify-between gap-3">
            <CarouselIndicatorGroup>
              {CHAINS.map(([name]) => <CarouselIndicator key={name} aria-label={name} />)}
            </CarouselIndicatorGroup>
            <div className="flex gap-2">
              <CarouselPrevious />
              <CarouselNext />
            </div>
          </div>
        </Carousel>
      </Preview>
      <Preview label="Rotating hero" className="block p-6">
        <Carousel aria-label="Why Namera" defaultPlaying interval={5000}>
          <CarouselViewport>
            <CarouselContent>
              {SLIDES.map(([title, body, tint]) => (
                <CarouselItem key={title}>
                  <div
                    className="grid min-h-[260px] grid-cols-[minmax(0,1fr)_auto] items-center gap-6 rounded-[22px] px-11 py-9 shadow-hairline"
                    style={{
                      background:
                        `radial-gradient(60% 80% at 80% 60%, color-mix(in srgb, ${tint} 14%, transparent), transparent 70%), var(--ink-2)`
                    }}
                  >
                    <div>
                      <h3 className="m-0 font-display text-[40px] leading-[1.05] font-normal text-fg-1">{title}</h3>
                      <p className="mt-2.5 max-w-[34ch] text-sm text-fg-3">{body}</p>
                    </div>
                    <Mark size={120} className="text-fg-1" />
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
