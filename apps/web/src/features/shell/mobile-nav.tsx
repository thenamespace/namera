import { Button } from "@namera-ai/ui/components/ui/button"
import { Sheet, SheetContent, SheetTitle } from "@namera-ai/ui/components/ui/drawer"
import { Link } from "@tanstack/react-router"
import { BLOG, NAV_GROUPS, type NavLink } from "./nav-links.ts"

const itemClass =
  "block rounded-xl px-3 py-2 font-sans text-[15px] text-fg-2 no-underline hover:bg-ink-3 hover:text-fg-1"

function Item({ item, onClick }: { readonly item: NavLink; readonly onClick: () => void }) {
  return "link" in item ?
    (
      <Link {...item.link} onClick={onClick} className={itemClass} activeProps={{ className: "bg-ink-3 text-fg-1!" }}>
        {item.label}
      </Link>
    ) :
    <a href={item.href} onClick={onClick} className={itemClass}>{item.label}</a>
}

/** The menu sheet itself, the desktop menus' links by group; loaded only when the menu is first opened (header.tsx). */
export function MobileNavSheet(
  { open, onOpenChange }: { readonly open: boolean; readonly onOpenChange: (open: boolean) => void }
) {
  const close = () => onOpenChange(false)
  return (
    <Sheet side="right" open={open} onOpenChange={onOpenChange}>
      <SheetContent
        data-analytics-location="mobile_menu"
        className="flex w-80 flex-col gap-6 overflow-y-auto px-3 pt-14 pb-8"
      >
        <SheetTitle className="sr-only">Menu</SheetTitle>
        {Object.values(NAV_GROUPS).map((group) => (
          <section key={group.label} aria-label={group.label} className="grid gap-0.5">
            <h2 className="m-0 px-3 pb-1 text-[12.5px] font-normal text-fg-3">{group.label}</h2>
            {group.links.map((item) => <Item key={item.label} item={item} onClick={close} />)}
          </section>
        ))}
        <Item item={BLOG} onClick={close} />
        <Button
          variant="primary"
          className="mt-2"
          render={<Link to="/docs/$" params={{ _splat: "sdk/quickstart" }} onClick={close} />}
        >
          Get started
        </Button>
      </SheetContent>
    </Sheet>
  )
}
