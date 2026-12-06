import {
  Breadcrumb,
  BreadcrumbCollapsed,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from "@namera-ai/ui/components/ui/breadcrumb"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Where you are, one quiet slash at a time." }

export default function BreadcrumbDemo() {
  return (
    <div className="grid gap-6">
      <Preview>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="#treasury">Treasury</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="#sessions">Sessions</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>research-agent</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </Preview>
      <Preview label="Collapsed">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="#docs">Docs</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbCollapsed
                items={[{ label: "SDK", href: "#sdk" }, { label: "Grant", href: "#grant" }, {
                  label: "Methods",
                  href: "#methods"
                }]}
              />
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>toAccount</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </Preview>
    </div>
  )
}
