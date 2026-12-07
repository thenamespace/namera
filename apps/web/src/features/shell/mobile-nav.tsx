import { Button } from "@namera-ai/ui/components/ui/button"
import { Sheet, SheetContent, SheetTitle } from "@namera-ai/ui/components/ui/drawer"
import { Link } from "@tanstack/react-router"
import { mainNav, site } from "../../lib/site.ts"

/** The menu sheet itself; loaded only when the menu is first opened (see header.tsx). */
export function MobileNavSheet(
  { open, onOpenChange }: { readonly open: boolean; readonly onOpenChange: (open: boolean) => void }
) {
  const close = () => onOpenChange(false)
  return (
    <Sheet side="right" open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-72 flex-col gap-1 px-3 pt-14">
        <SheetTitle className="sr-only">Menu</SheetTitle>
        {mainNav.map((item) => (
          <Link
            key={item.label}
            {...item.link}
            onClick={close}
            className="rounded-xl px-3 py-2.5 font-sans text-[15px] text-fg-2 hover:bg-ink-3 hover:text-fg-1"
            activeProps={{ className: "bg-ink-3 text-fg-1!" }}
          >
            {item.label}
          </Link>
        ))}
        <a href={site.github} className="rounded-xl px-3 py-2.5 font-sans text-[15px] text-fg-2 hover:bg-ink-3">
          GitHub
        </a>
        <Button
          variant="primary"
          className="mt-4"
          render={<Link to="/docs/$" params={{ _splat: "sdk/quickstart" }} onClick={close} />}
        >
          Get started
        </Button>
      </SheetContent>
    </Sheet>
  )
}
