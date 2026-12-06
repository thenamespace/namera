import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuLabel,
  SidebarProvider,
  SidebarTrigger
} from "@namera-ai/ui/components/ui/sidebar"
import { Icon, type IconSvgElement } from "@namera-ai/ui/icons/icon"
import {
  ActivityIcon,
  ChainsIcon,
  HomeIcon,
  KeyIcon,
  PolicyIcon,
  SettingsIcon,
  UserIcon
} from "@namera-ai/ui/icons/set"
import { useState } from "react"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "The console's spine. Collapses to an icon rail with ⌘B; a drawer on mobile." }

interface Entry {
  readonly id: string
  readonly label: string
  readonly icon: IconSvgElement
  readonly count?: number
  readonly denied?: number
}

const GROUPS: ReadonlyArray<{ readonly label?: string; readonly items: ReadonlyArray<Entry> }> = [
  { items: [{ id: "overview", label: "Overview", icon: HomeIcon }] },
  {
    label: "Agents",
    items: [
      { id: "sessions", label: "Sessions", icon: KeyIcon, count: 12 },
      { id: "policies", label: "Policies", icon: PolicyIcon },
      { id: "activity", label: "Activity", icon: ActivityIcon, denied: 3 }
    ]
  },
  {
    label: "Account",
    items: [
      { id: "owners", label: "Owners", icon: UserIcon, count: 2 },
      { id: "chains", label: "Chains", icon: ChainsIcon, count: 5 },
      { id: "settings", label: "Settings", icon: SettingsIcon }
    ]
  }
]

export default function SidebarDemo() {
  const [active, setActive] = useState("sessions")
  return (
    <div className="grid gap-6">
      <Preview className="block p-0">
        <SidebarProvider className="h-[560px] min-h-0 overflow-hidden">
          <Sidebar className="h-full">
            <SidebarHeader>
              <span className="flex-1 truncate font-sans text-[15px] font-medium tracking-[-0.03em] text-fg-1 group-data-[state=collapsed]/sidebar:hidden">
                Namera
              </span>
              <SidebarTrigger />
            </SidebarHeader>
            <SidebarContent>
              {GROUPS.map((group) => (
                <SidebarGroup key={group.label ?? "home"}>
                  {group.label !== undefined && <SidebarGroupLabel>{group.label}</SidebarGroupLabel>}
                  <SidebarMenu>
                    {group.items.map((item) => (
                      <SidebarMenuItem key={item.id}>
                        <SidebarMenuButton
                          isActive={active === item.id}
                          tooltip={item.label}
                          onClick={() => setActive(item.id)}
                        >
                          <Icon icon={item.icon} />
                          <SidebarMenuLabel>{item.label}</SidebarMenuLabel>
                          {item.count !== undefined && <SidebarMenuBadge>{item.count}</SidebarMenuBadge>}
                          {item.denied !== undefined && (
                            <SidebarMenuBadge tone="deny" aria-label={`${item.denied} denied`}>
                              {item.denied}
                            </SidebarMenuBadge>
                          )}
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroup>
              ))}
            </SidebarContent>
            <SidebarFooter>
              <div className="grid grid-cols-[1fr_auto] gap-2 px-1 text-xs text-fg-3 group-data-[state=collapsed]/sidebar:hidden">
                <span>Spent today</span>
                <b className="font-normal text-fg-1 tabular-nums">82.40 / 300 USDC</b>
                <i className="col-span-2 h-1 overflow-hidden rounded-xs bg-white/6">
                  <em className="block h-full w-[27%] bg-fg-1" />
                </i>
              </div>
            </SidebarFooter>
          </Sidebar>
          <SidebarInset className="px-7 py-5">
            <div className="mb-[18px] font-sans text-lg tracking-[-0.02em] text-fg-1 capitalize">{active}</div>
            {[72, 58, 64, 46, 52].map((width) => (
              <div key={width} className="flex h-[52px] items-center gap-3 border-b-[0.75px] border-line-1">
                <i className="size-7 rounded-[9px] bg-white/5" />
                <span className="h-2.5 rounded-[5px] bg-white/4.5" style={{ width: `${width}%` }} />
              </div>
            ))}
          </SidebarInset>
        </SidebarProvider>
      </Preview>
    </div>
  )
}
