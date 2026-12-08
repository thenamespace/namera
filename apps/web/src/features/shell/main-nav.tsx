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
import type { ReactNode } from "react"
import { BLOG, docs, NAV_GROUPS, type NavLink } from "./nav-links.ts"

/* The header's menus, Resend-style: a panel per menu with large plain links on the left and illustrated cards on
   the right, drawn from the site's own art (the section tiles' stills, the policy covers, the runtime logos). */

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
    <div className={cn("grid content-start gap-x-8", columns === 2 && "grid-cols-2")}>
      {items.map((item) => <PanelLink key={item.label} item={item} />)}
    </div>
  )
}

// Cards are panel features (no fixed height, unlike a top-level link) laid out as Resend's: square-ish, title on top.
const cardClass = "group/card min-h-0 content-stretch gap-0 rounded-[18px] p-0"

/** A tall card with a title in its corner and art filling the rest. */
function ArtCard(
  { item, art, className }: { readonly item: NavLink; readonly art: ReactNode; readonly className?: string }
) {
  const body = (
    <>
      {art}
      <span className="relative self-start p-[18px] text-[15px] font-medium tracking-[-0.01em]">{item.label}</span>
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

/** A wide card: a 3D tile's still on the left, a title and a line on the right, like Resend's Handbook card. */
function TileCard(
  { item, tile, detail }: { readonly item: NavLink; readonly tile: string; readonly detail: string }
) {
  const body = (
    <span className="grid grid-cols-[96px_minmax(0,1fr)] items-center gap-4 p-3 pr-5">
      <img
        src={`/tiles/${tile}.webp`}
        alt=""
        width={96}
        height={96}
        loading="lazy"
        className="size-24 mix-blend-lighten transition-transform duration-500 ease-(--ease-glide) group-hover/card:scale-[1.04]"
      />
      <span className="grid gap-1">
        <span className="text-[15px] font-medium tracking-[-0.01em]">{item.label}</span>
        <span className="text-[13.5px] leading-snug text-fg-3">{detail}</span>
      </span>
    </span>
  )
  return "link" in item ?
    <NavigationMenuFeature render={<Link {...item.link} />} className={cardClass}>{body}</NavigationMenuFeature> :
    <NavigationMenuFeature href={item.href} className={cardClass}>{body}</NavigationMenuFeature>
}

/** A card's art: faint lines rising from the bottom, or a fine grid, fading in towards the foot of the card. */
function Lines({ variant }: { readonly variant: "rise" | "grid" }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 opacity-70 transition-opacity duration-500 group-hover/card:opacity-100 [mask-image:linear-gradient(180deg,transparent_20%,#000_75%)]"
      style={variant === "rise" ?
        { backgroundImage: "repeating-linear-gradient(90deg, transparent 0 22px, rgb(255 255 255 / 0.07) 22px 23px)" } :
        {
          backgroundImage:
            "linear-gradient(rgb(255 255 255 / 0.06) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.06) 1px, transparent 1px)",
          backgroundSize: "18px 18px"
        }}
    />
  )
}

/** The tall card's art: a policy as code, dimmed, sitting at the foot of the card. */
function PolicyCode() {
  return (
    <code
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-[18px] bottom-[18px] font-mono text-[12px] leading-[1.7] whitespace-pre text-fg-3 transition-colors duration-500 group-hover/card:text-fg-2"
    >
      {`Policy.spend({
  token: USDC,
  amount: 200n,
  period: "day",
})`}
    </code>
  )
}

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
    <NavigationMenu aria-label="Main">
      <NavigationMenuList>
        <NavigationMenuItem value="product">
          <NavigationMenuTrigger>{product.label}</NavigationMenuTrigger>
          <NavigationMenuContent>
            <div className="grid w-[760px] grid-cols-[minmax(0,1fr)_380px] gap-6 p-6">
              <Links items={product.links} columns={2} />
              <div className="grid h-[300px] grid-cols-2 grid-rows-2 gap-3">
                <ArtCard
                  item={{ label: "Policies", link: linkOptions({ to: "/policies" }) }}
                  art={<PolicyCode />}
                  className="row-span-2"
                />
                <ArtCard item={policy("Spending limits", "spend")} art={<Lines variant="grid" />} />
                <ArtCard
                  item={{ label: "Ecosystem", link: linkOptions({ to: "/ecosystem" }) }}
                  art={<Lines variant="rise" />}
                />
              </div>
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>

        <NavigationMenuItem value="developers">
          <NavigationMenuTrigger>{developers.label}</NavigationMenuTrigger>
          <NavigationMenuContent>
            <div className="grid w-[640px] grid-cols-[200px_minmax(0,1fr)] gap-6 p-6">
              <Links items={developers.links} />
              <div className="grid gap-3">
                <p className="m-0 px-1 text-[13px] text-fg-3">Runs wherever TypeScript does</p>
                <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0">
                  {RUNTIMES.map(([logo, name]) => (
                    <li
                      key={logo}
                      title={name}
                      className="grid aspect-[4/3] place-items-center rounded-[14px] bg-ink-2 shadow-[inset_0_0_0_1px_var(--line-1)]"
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
            <div className="grid w-[700px] grid-cols-[230px_minmax(0,1fr)] gap-6 p-6">
              <Links items={agents.links} />
              <div className="grid gap-3">
                <TileCard
                  item={docs("Ask for access", "sdk/let-an-agent-ask-for-access")}
                  tile="mcp"
                  detail="The agent requests what it needs; you approve with a passkey."
                />
                <TileCard
                  item={docs("Act inside a grant", "sdk/act-as-the-agent")}
                  tile="sdk"
                  detail="Send operations with a session key that can't do more."
                />
              </div>
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>

        <NavigationMenuItem value="resources">
          <NavigationMenuTrigger>{resources.label}</NavigationMenuTrigger>
          <NavigationMenuContent>
            <div className="grid w-[640px] grid-cols-[170px_minmax(0,1fr)] gap-6 p-6">
              <Links items={resources.links} />
              <div className="grid gap-3">
                <TileCard
                  item={{ label: "Ecosystem", link: linkOptions({ to: "/ecosystem" }) }}
                  tile="passkey"
                  detail="Products whose agents act inside Namera permissions."
                />
                <TileCard
                  item={docs("Security", "contracts/trust-model")}
                  tile="sdk"
                  detail="The trust model, and what the contracts do and don't check."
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
