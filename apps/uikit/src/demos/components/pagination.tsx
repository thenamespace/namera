import {
  Pagination,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious
} from "@namera-ai/ui/components/ui/pagination"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Pages of activity. The current page sits on a lit chip." }

export default function PaginationDemo() {
  return (
    <div className="grid gap-6">
      <Preview>
        <Pagination aria-label="Activity pages" pageCount={24} defaultPage={6}>
          <PaginationList>
            {({ items }) => (
              <>
                <PaginationItem>
                  <PaginationPrevious />
                </PaginationItem>
                {items.map((item) => (
                  <PaginationItem key={item}>
                    {typeof item === "number" ? <PaginationLink page={item} /> : <PaginationEllipsis />}
                  </PaginationItem>
                ))}
                <PaginationItem>
                  <PaginationNext />
                </PaginationItem>
              </>
            )}
          </PaginationList>
        </Pagination>
      </Preview>
    </div>
  )
}
