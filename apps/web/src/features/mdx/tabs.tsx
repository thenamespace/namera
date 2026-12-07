import { Tabs as KitTabs, TabsList, TabsPanel, TabsTab } from "@namera-ai/ui/components/ui/tabs"
import { Children, isValidElement, type ReactElement, type ReactNode } from "react"

/**
 * Tabs in MDX, for package managers and for the Promise and Effect APIs:
 *
 * ```mdx
 * <Tabs items={["pnpm", "npm"]}>
 *   <Tab value="pnpm">…</Tab>
 *   <Tab value="npm">…</Tab>
 * </Tabs>
 * ```
 */
export function Tabs({ items, children }: { readonly items: ReadonlyArray<string>; readonly children: ReactNode }) {
  const tabs = Children.toArray(children).filter((child): child is ReactElement<TabProps> => isValidElement(child))
  return (
    <KitTabs defaultValue={items[0]} variant="underline" className="my-6 grid gap-1">
      <TabsList aria-label="Variants">
        {items.map((item) => <TabsTab key={item} value={item}>{item}</TabsTab>)}
      </TabsList>
      {tabs.map((tab) => (
        <TabsPanel key={tab.props.value} value={tab.props.value} className="[&>figure]:mt-2 [&>pre]:mt-2">
          {tab.props.children}
        </TabsPanel>
      ))}
    </KitTabs>
  )
}

interface TabProps {
  readonly value: string
  readonly children: ReactNode
}

/** One tab's content; `value` matches one of the `Tabs` items. Rendered by `Tabs`. */
export function Tab({ children }: TabProps) {
  return <>{children}</>
}
