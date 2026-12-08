import { Avatar, AvatarFallback } from "@namera-ai/ui/components/ui/avatar"
import { Button } from "@namera-ai/ui/components/ui/button"
import { Skeleton, SkeletonBox } from "@namera-ai/ui/components/ui/skeleton"
import { useEffect, useState } from "react"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "A placeholder shaped like the content that is loading, so nothing shifts when it arrives."
}

interface Customer {
  readonly name: string
  readonly email: string
  readonly amount: string
}

const CUSTOMERS: ReadonlyArray<Customer> = [
  { name: "Olivia Martin", email: "olivia.martin@email.com", amount: "+$1,999.00" },
  { name: "Jackson Lee", email: "jackson.lee@email.com", amount: "+$39.00" },
  { name: "Isabella Nguyen", email: "isabella.nguyen@email.com", amount: "+$299.00" }
]

const initials = (name: string) => name.split(" ").map((word) => word[0]).join("")

function CustomerRow({ customer }: { readonly customer: Customer }) {
  return (
    <div className="flex items-center gap-3 px-3 py-2.5">
      <Avatar>
        <AvatarFallback>{initials(customer.name)}</AvatarFallback>
      </Avatar>
      <div className="grid min-w-0 flex-1 gap-1">
        <b className="text-[13.5px] font-medium text-fg-1">{customer.name}</b>
        <span className="text-xs text-fg-3">{customer.email}</span>
      </div>
      <em className="text-[13px] text-fg-1 not-italic tabular-nums">{customer.amount}</em>
    </div>
  )
}

export default function SkeletonDemo() {
  const [customers, setCustomers] = useState<ReadonlyArray<Customer> | null>(null)
  useEffect(() => {
    if (customers !== null) return
    const id = setTimeout(() => setCustomers(CUSTOMERS), 2000)
    return () => clearTimeout(id)
  }, [customers])

  return (
    <div className="grid gap-16">
      <Preview label="List · measured from a sample">
        <div className="grid w-full max-w-lg gap-3">
          <div className="flex justify-end">
            <Button size="sm" variant="ghost" onClick={() => setCustomers(null)}>Reload</Button>
          </div>
          <div className="grid rounded-2xl bg-ink-0 p-1.5 shadow-hairline">
            <Skeleton data={customers} sample={CUSTOMERS} label="Loading customers">
              {(loaded) => loaded.map((customer) => <CustomerRow key={customer.name} customer={customer} />)}
            </Skeleton>
          </div>
        </div>
      </Preview>
      <Preview label="Boxes · no sample">
        <div className="grid w-full max-w-lg gap-2.5">
          <SkeletonBox width="40%" height={14} />
          <SkeletonBox width="100%" height={10} />
          <SkeletonBox width="85%" height={10} />
          <SkeletonBox width={160} height={90} radius={14} />
        </div>
      </Preview>
    </div>
  )
}
