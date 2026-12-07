import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuFeature,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger
} from "@namera-ai/ui/components/ui/navigation-menu"
import { Link } from "@tanstack/react-router"
import type { ReactElement, ReactNode } from "react"
import { site } from "../../lib/site.ts"

/* The header's main links, Resend-style: two panels of plain links (Product with two feature tiles, Developers) and
   a Blog link. Only pages that exist are linked; add more as docs land. */

/** A plain link in a panel: just the words, lit on hover. */
function PanelLink(
  { children, href, render }: {
    readonly children: ReactNode
    /** A plain URL, for pages outside the router. */
    readonly href?: string
    /** A router link, for pages inside it. */
    readonly render?: ReactElement
  }
) {
  return (
    <NavigationMenuLink
      {...(render === undefined ? { href } : { render })}
      className="h-auto justify-start rounded-lg px-2.5 py-2 text-[15px] text-fg-2 hover:bg-ink-3 hover:text-fg-1"
    >
      {children}
    </NavigationMenuLink>
  )
}

/** A feature tile's backdrop: faint lines rising from the bottom, like the landing page's illustrations. */
function Lines({ variant }: { readonly variant: "rise" | "grid" }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 opacity-60 [mask-image:linear-gradient(180deg,transparent,#000_55%)]"
      style={{
        backgroundImage: variant === "rise" ?
          "repeating-linear-gradient(90deg, transparent 0 22px, rgb(255 255 255 / 0.07) 22px 23px)" :
          "linear-gradient(rgb(255 255 255 / 0.06) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255 / 0.06) 1px, transparent 1px)",
        backgroundSize: variant === "rise" ? undefined : "18px 18px"
      }}
    />
  )
}

export function MainNav() {
  return (
    <NavigationMenu aria-label="Main">
      <NavigationMenuList>
        <NavigationMenuItem value="product">
          <NavigationMenuTrigger>Product</NavigationMenuTrigger>
          <NavigationMenuContent>
            <div className="grid w-[600px] grid-cols-[180px_minmax(0,1fr)] gap-3 p-1">
              <div className="grid content-start gap-0.5 py-1">
                <PanelLink href="/#how-it-works">How it works</PanelLink>
                <PanelLink render={<Link to="/policies" />}>Policies</PanelLink>
                <PanelLink render={<Link to="/ecosystem" />}>Ecosystem</PanelLink>
                <PanelLink render={<Link to="/docs/$" params={{ _splat: "sdk/quickstart" }} />}>Quickstart</PanelLink>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <NavigationMenuFeature render={<Link to="/policies" />} className="min-h-[200px]">
                  <Lines variant="rise" />
                  <b className="relative text-[15px] font-medium">Policies</b>
                  <span className="relative text-[12.5px] leading-[1.4] text-fg-3">
                    Spend limits, allowed calls, rate limits and more.
                  </span>
                </NavigationMenuFeature>
                <NavigationMenuFeature render={<Link to="/ecosystem" />} className="min-h-[200px]">
                  <Lines variant="grid" />
                  <b className="relative text-[15px] font-medium">Ecosystem</b>
                  <span className="relative text-[12.5px] leading-[1.4] text-fg-3">
                    Products built with Namera.
                  </span>
                </NavigationMenuFeature>
              </div>
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem value="developers">
          <NavigationMenuTrigger>Developers</NavigationMenuTrigger>
          <NavigationMenuContent>
            <div className="grid w-[380px] grid-cols-2 gap-x-2 gap-y-0.5 p-1">
              <PanelLink render={<Link to="/docs/$" params={{ _splat: "sdk" }} />}>Docs</PanelLink>
              <PanelLink render={<Link to="/docs/$" params={{ _splat: "sdk/quickstart" }} />}>Quickstart</PanelLink>
              <PanelLink render={<Link to="/docs/$" params={{ _splat: "sdk/sessions-and-policies" }} />}>
                Concepts
              </PanelLink>
              <PanelLink href="/llms.txt">llms.txt</PanelLink>
              <PanelLink href={site.github}>GitHub</PanelLink>
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem value="blog">
          <NavigationMenuLink render={<Link to="/blog" />}>Blog</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}
