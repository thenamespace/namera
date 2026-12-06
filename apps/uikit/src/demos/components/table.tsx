import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableContainer,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow
} from "@namera-ai/ui/components/ui/table"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "Plain table parts for small, static data. Use the data table when it needs sorting or paging."
}

const INVOICES = [
  ["INV001", "Paid", "Credit card", "$250.00"],
  ["INV002", "Pending", "PayPal", "$150.00"],
  ["INV003", "Unpaid", "Bank transfer", "$350.00"],
  ["INV004", "Paid", "Credit card", "$450.00"]
] as const

export default function TableDemo() {
  return (
    <div className="grid gap-16">
      <Preview label="Invoices">
        <TableContainer className="max-w-3xl">
          <Table>
            <TableCaption>A list of your recent invoices.</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Method</TableHead>
                <TableHead data-align="end">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {INVOICES.map(([invoice, status, method, amount]) => (
                <TableRow key={invoice}>
                  <TableCell className="font-medium text-fg-1">{invoice}</TableCell>
                  <TableCell>{status}</TableCell>
                  <TableCell>{method}</TableCell>
                  <TableCell data-align="end" className="tabular-nums">{amount}</TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell colSpan={3}>Total</TableCell>
                <TableCell data-align="end" className="tabular-nums">$1,200.00</TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </TableContainer>
      </Preview>
    </div>
  )
}
