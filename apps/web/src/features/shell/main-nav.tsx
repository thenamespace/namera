import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuFeature,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger
} from "@namera-ai/ui/components/ui/navigation-menu"
import { cn } from "@namera-ai/ui/lib/cn"
import { Link, linkOptions } from "@tanstack/react-router"
import { track } from "../../lib/analytics/client.ts"
import { BLOG, docs, NAV_GROUPS, type NavLink } from "./nav-links.ts"

/* The header's menus, Resend-style: one fixed-size panel, centred under the menu, whose content changes with the open
   menu: large plain links on the left, simple cards (or the runtime logos) on the right. */

const linkClass =
  "block rounded-lg px-1 py-[7px] text-[16px] leading-snug text-fg-2 no-underline outline-none transition-colors hover:text-fg-1 focus-visible:text-fg-1 data-highlighted:text-fg-1"

/** A plain link in a panel: just the words, lit on hover. */
function PanelLink({ item }: { readonly item: NavLink }) {
  return "link" in item ?
    <NavigationMenuLink render={<Link {...item.link} />} className={linkClass}>{item.label}</NavigationMenuLink> :
    <NavigationMenuLink href={item.href} className={linkClass}>{item.label}</NavigationMenuLink>
}

function Links({ items, columns = 1 }: { readonly items: ReadonlyArray<NavLink>; readonly columns?: 1 | 2 }) {
  return (
    <div className={cn("grid content-start gap-x-6", columns === 2 && "grid-cols-2")}>
      {items.map((item) => <PanelLink key={item.label} item={item} />)}
    </div>
  )
}

// Cards are panel features (no fixed height, unlike a top-level link): a title and a line on top, faint line art below.
const cardClass = "group/card min-h-0 content-start gap-1 rounded-[16px] p-4"

const ART = {
  rise: { backgroundImage: "repeating-linear-gradient(90deg, transparent 0 22px, rgb(255 255 255 / 0.08) 22px 23px)" },
  grid: {
    backgroundImage:
      "linear-gradient(rgb(255 255 255 / 0.07) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.07) 1px, transparent 1px)",
    backgroundSize: "18px 18px"
  },
  dots: {
    backgroundImage: "radial-gradient(rgb(255 255 255 / 0.14) 1px, transparent 1.5px)",
    backgroundSize: "14px 14px"
  }
} as const

/** A card in a panel: its title and one line, over faint line art that fades in towards the foot. */
function Card(
  { item, detail, art, className }: {
    readonly item: NavLink
    readonly detail: string
    readonly art: keyof typeof ART
    readonly className?: string
  }
) {
  const body = (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-70 transition-opacity duration-500 group-hover/card:opacity-100 [mask-image:linear-gradient(180deg,transparent_30%,#000_95%)]"
        style={ART[art]}
      />
      <span className="relative text-[15px] font-medium tracking-[-0.01em]">{item.label}</span>
      <span className="relative text-[13px] leading-snug text-fg-3">{detail}</span>
    </>
  )
  return "link" in item ?
    (
      <NavigationMenuFeature render={<Link {...item.link} />} className={cn(cardClass, className)}>
        {body}
      </NavigationMenuFeature>
    ) :
    <NavigationMenuFeature href={item.href} className={cn(cardClass, className)}>{body}</NavigationMenuFeature>
}

/** Every panel is this size, so between menus only the content changes, as on Resend. */
const panelClass = "grid h-[300px] w-[680px] grid-cols-[290px_minmax(0,1fr)] gap-4 p-5"

const RUNTIMES = [
  ["nodedotjs", "Node.js"],
  ["bun", "Bun"],
  ["deno", "Deno"],
  ["cloudflareworkers", "Cloudflare Workers"],
  ["googlechrome", "Browsers"],
  ["typescript", "TypeScript"]
] as const

const policy = (label: string, slug: string): NavLink => ({
  label,
  link: linkOptions({ to: "/policies/$slug", params: { slug } })
})

export function MainNav() {
  const { agents, developers, product, resources } = NAV_GROUPS
  return (
    <NavigationMenu
      aria-label="Main"
      anchor="menu"
      onValueChange={(menu) => {
        if (typeof menu === "string" && menu !== "") track("nav_menu_opened", { menu })
      }}
    >
      <NavigationMenuList>
        <NavigationMenuItem value="product">
          <NavigationMenuTrigger>{product.label}</NavigationMenuTrigger>
          <NavigationMenuContent>
            <div data-analytics-location="header_menu" className={panelClass}>
              <Links items={product.links} columns={2} />
              <div className="grid grid-cols-2 grid-rows-2 gap-2.5">
                <Card
                  item={{ label: "Policies", link: linkOptions({ to: "/policies" }) }}
                  detail="Every rule a session can enforce."
                  art="rise"
                  className="row-span-2"
                />
                <Card item={policy("Spending limits", "spend")} detail="Budgets that reset." art="grid" />
                <Card
                  item={{ label: "Ecosystem", link: linkOptions({ to: "/ecosystem" }) }}
                  detail="Built with Namera."
                  art="dots"
                />
              </div>
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>

        <NavigationMenuItem value="developers">
          <NavigationMenuTrigger>{developers.label}</NavigationMenuTrigger>
          <NavigationMenuContent>
            <div data-analytics-location="header_menu" className={panelClass}>
              <Links items={developers.links} />
              <div className="grid content-start gap-3">
                <p className="m-0 px-1 text-[13px] text-fg-3">Runs wherever TypeScript does</p>
                <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0">
                  {RUNTIMES.map(([logo, name]) => (
                    <li
                      key={logo}
                      title={name}
                      className="grid h-[92px] place-items-center rounded-[14px] bg-ink-2 shadow-[inset_0_0_0_1px_var(--line-1)]"
                    >
                      <img
                        src={`/logos/runtimes/${logo}.svg`}
                        alt={name}
                        width={28}
                        height={28}
                        className="size-7 opacity-45 brightness-0 invert"
                      />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>

        <NavigationMenuItem value="agents">
          <NavigationMenuTrigger>{agents.label}</NavigationMenuTrigger>
          <NavigationMenuContent>
            <div data-analytics-location="header_menu" className={panelClass}>
              <Links items={agents.links} />
              <div className="grid grid-rows-2 gap-2.5">
                <Card
                  item={docs("Ask for access", "sdk/let-an-agent-ask-for-access")}
                  detail="The agent asks; you approve with a passkey."
                  art="dots"
                />
                <Card
                  item={docs("Act inside a grant", "sdk/act-as-the-agent")}
                  detail="A session key that can't do more."
                  art="rise"
                />
              </div>
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>

        <NavigationMenuItem value="resources">
          <NavigationMenuTrigger>{resources.label}</NavigationMenuTrigger>
          <NavigationMenuContent>
            <div data-analytics-location="header_menu" className={panelClass}>
              <Links items={resources.links} />
              <div className="grid grid-rows-2 gap-2.5">
                <Card
                  item={{ label: "Ecosystem", link: linkOptions({ to: "/ecosystem" }) }}
                  detail="Products whose agents act inside Namera permissions."
                  art="grid"
                />
                <Card
                  item={docs("Security", "contracts/trust-model")}
                  detail="What the contracts check, and what they trust."
                  art="dots"
                />
              </div>
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>

        <NavigationMenuItem value="blog">
          {"link" in BLOG && <NavigationMenuLink render={<Link {...BLOG.link} />}>{BLOG.label}</NavigationMenuLink>}
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}
