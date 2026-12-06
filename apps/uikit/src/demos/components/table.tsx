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
  description: "Plain table parts for small, static data. Reach for the data table when it sorts or grows."
}

const POLICIES = [
  ["Policy.spend", "USDC", "50 / day", "31.25"],
  ["Policy.spend", "WETH", "0.02 / day", "0.004"],
  ["Policy.rateLimit", "All calls", "60 / hour", "41"],
  ["Policy.gas", "ETH", "0.01 / day", "0.0031"]
] as const

export default function TableDemo() {
  return (
    <div className="grid gap-6">
      <Preview label="Policies on a session" className="block p-6">
        <TableContainer className="mx-auto max-w-3xl">
          <Table>
            <TableCaption>research-agent · Base · expires in 6 days</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>Policy</TableHead>
                <TableHead>Applies to</TableHead>
                <TableHead data-align="end">Limit</TableHead>
                <TableHead data-align="end">Used</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {POLICIES.map(([policy, target, limit, used]) => (
                <TableRow key={`${policy}-${target}`}>
                  <TableCell className="font-mono text-xs text-fg-1">{policy}</TableCell>
                  <TableCell>{target}</TableCell>
                  <TableCell data-align="end" className="font-mono text-xs">{limit}</TableCell>
                  <TableCell data-align="end" className="font-mono text-xs">{used}</TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell colSpan={3}>4 policies</TableCell>
                <TableCell data-align="end" className="font-mono text-xs">Grant.create</TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </TableContainer>
      </Preview>
    </div>
  )
}
