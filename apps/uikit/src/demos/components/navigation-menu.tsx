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
  KeyIcon,
  LogIcon,
  McpIcon,
  PasskeyIcon,
  PolicyIcon,
  SdkIcon
} from "@namera-ai/ui/icons/set"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "The site's mega menu: one glass panel that resizes and slides between sections." }

export default function NavigationMenuDemo() {
  return (
    <div className="grid gap-6">
      <Preview className="min-h-[440px] items-start">
        <header className="flex h-16 w-full items-center gap-5 rounded-2xl bg-black/55 ps-5 pe-4 shadow-[inset_0_0_0_0.75px_var(--line-2),var(--shadow-sheen)]">
          <span className="font-sans text-[15px] font-medium tracking-[-0.03em] text-fg-1">Namera</span>
          <div className="flex flex-1 justify-center">
            <NavigationMenu aria-label="Main">
              <NavigationMenuList>
                <NavigationMenuItem value="product">
                  <NavigationMenuTrigger>Product</NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <div className="grid w-[600px] grid-cols-[220px_minmax(0,1fr)] gap-1">
                      <NavigationMenuFeature href="#sessions">
                        <b className="font-display text-[22px] leading-[1.1] font-normal">
                          Give agents <em>exact</em> access.
                        </b>
                        <span className="font-body text-[13px] leading-[1.45] text-fg-2">
                          Scoped, revocable session keys on Kernel smart accounts.
                        </span>
                      </NavigationMenuFeature>
                      <div className="grid gap-0.5">
                        <NavigationMenuCard
                          href="#sessions"
                          icon={<Icon icon={KeyIcon} />}
                          title="Sessions"
                          description="Signer, window, policies. Deny by default."
                        />
                        <NavigationMenuCard
                          href="#policies"
                          icon={<Icon icon={PolicyIcon} />}
                          title="Policies"
                          description="Spend, functions, rate and gas limits."
                        />
                        <NavigationMenuCard
                          href="#passkeys"
                          icon={<Icon icon={PasskeyIcon} />}
                          title="Passkeys"
                          description="Own the account with Face ID or Touch ID."
                        />
                        <NavigationMenuCard
                          href="#activity"
                          icon={<Icon icon={ActivityIcon} />}
                          title="Activity"
                          description="Every call, allowed or denied, per chain."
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
                        href="#sdk"
                        icon={<Icon icon={SdkIcon} />}
                        title="SDK"
                        description="viem-native TypeScript"
                      />
                      <NavigationMenuCard
                        href="#mcp"
                        icon={<Icon icon={McpIcon} />}
                        title="MCP server"
                        description="Grants for Claude and others"
                      />
                      <NavigationMenuCard
                        href="#examples"
                        icon={<Icon icon={CodeIcon} />}
                        title="Examples"
                        description="Agents that spend safely"
                      />
                      <NavigationMenuCard
                        href="#changelog"
                        icon={<Icon icon={LogIcon} />}
                        title="Changelog"
                        description="What shipped in rc.2"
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
          <Button size="sm" variant="primary">Open console</Button>
        </header>
      </Preview>
    </div>
  )
}
