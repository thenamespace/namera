import { Button } from "@namera-ai/ui/components/ui/button"
import {
  NavigationMenu,
  NavigationMenuCard,
  NavigationMenuContent,
  NavigationMenuFeature,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger
} from "@namera-ai/ui/components/ui/navigation-menu"
import { Icon } from "@namera-ai/ui/icons/icon"
import {
  ActivityIcon,
  CodeIcon,
  GlobeIcon,
  LogIcon,
  MailIcon,
  NotificationIcon,
  SearchIcon,
  SettingsIcon
} from "@namera-ai/ui/icons/set"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "A site's main links grouped into panels. One panel resizes and slides between sections."
}

export default function NavigationMenuDemo() {
  return (
    <div className="grid gap-16">
      <Preview className="items-start">
        <header className="flex h-16 w-full items-center gap-5 rounded-2xl bg-ink-0 ps-5 pe-4 shadow-[inset_0_0_0_1px_var(--line-2)]">
          <span className="font-sans text-[15px] font-medium tracking-[-0.03em] text-fg-1">Acme</span>
          <div className="flex flex-1 justify-center">
            <NavigationMenu aria-label="Main">
              <NavigationMenuList>
                <NavigationMenuItem value="product">
                  <NavigationMenuTrigger>Product</NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <div className="grid w-[600px] grid-cols-[220px_minmax(0,1fr)] gap-1">
                      <NavigationMenuFeature href="#overview">
                        <b className="font-display text-[22px] leading-[1.1] font-normal">
                          Build <em>faster</em> together.
                        </b>
                        <span className="font-body text-[13px] leading-[1.45] text-fg-2">
                          Everything your team needs to plan, ship and measure.
                        </span>
                      </NavigationMenuFeature>
                      <div className="grid gap-0.5">
                        <NavigationMenuCard
                          href="#analytics"
                          icon={<Icon icon={ActivityIcon} />}
                          title="Analytics"
                          description="See how people use your product."
                        />
                        <NavigationMenuCard
                          href="#search"
                          icon={<Icon icon={SearchIcon} />}
                          title="Search"
                          description="Find anything across your workspace."
                        />
                        <NavigationMenuCard
                          href="#notifications"
                          icon={<Icon icon={NotificationIcon} />}
                          title="Notifications"
                          description="Alerts by email, push or Slack."
                        />
                        <NavigationMenuCard
                          href="#automations"
                          icon={<Icon icon={SettingsIcon} />}
                          title="Automations"
                          description="Run workflows on a schedule."
                        />
                      </div>
                    </div>
                  </NavigationMenuContent>
                </NavigationMenuItem>
                <NavigationMenuItem value="developers">
                  <NavigationMenuTrigger>Developers</NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <div className="grid w-[540px] grid-cols-2 gap-1">
                      <NavigationMenuCard
                        href="#docs"
                        icon={<Icon icon={CodeIcon} />}
                        title="Documentation"
                        description="Guides and API reference"
                      />
                      <NavigationMenuCard
                        href="#integrations"
                        icon={<Icon icon={GlobeIcon} />}
                        title="Integrations"
                        description="Connect the tools you use"
                      />
                      <NavigationMenuCard
                        href="#support"
                        icon={<Icon icon={MailIcon} />}
                        title="Support"
                        description="Talk to the team"
                      />
                      <NavigationMenuCard
                        href="#changelog"
                        icon={<Icon icon={LogIcon} />}
                        title="Changelog"
                        description="What shipped this month"
                      />
                    </div>
                  </NavigationMenuContent>
                </NavigationMenuItem>
                <NavigationMenuItem>
                  <NavigationMenuLink href="#pricing">Pricing</NavigationMenuLink>
                </NavigationMenuItem>
              </NavigationMenuList>
            </NavigationMenu>
          </div>
          <Button size="sm" variant="primary">Sign up</Button>
        </header>
      </Preview>
    </div>
  )
}
