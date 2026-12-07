import { Badge } from "@namera-ai/ui/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow
} from "@namera-ai/ui/components/ui/table"
import { Preview } from "../../features/docs/preview.tsx"
import { GrantReview, SignButton } from "../../features/patterns/grant-review.tsx"

export const meta = {
  description: "Every policy as one plain line. Risks in colour. One passkey tap."
}

const RISKS = [
  ["GAS_LIMIT_REQUIRED", "No Policy.gas", "deny", "Error, blocks signing"],
  ["ANY_CALL", "Policy.anyCall", "warn", "Warning"],
  ["LONG_SESSION", "Over 90 days", "warn", "Warning"]
] as const

export default function GrantReviewDemo() {
  return (
    <div className="grid gap-16">
      <Preview>
        <div className="grid w-full rounded-[20px] bg-[radial-gradient(60%_50%_at_50%_40%,var(--ink-1),var(--ink-0))] px-3 py-10 shadow-hairline sm:py-12">
          <GrantReview />
        </div>
      </Preview>

      <Preview label="Sign button">
        <SignButton state="idle" />
        <SignButton state="waiting" />
        <SignButton state="signed" />
      </Preview>

      <Preview label="Risk codes" className="grid">
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>When</TableHead>
                <TableHead className="text-right">Effect</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {RISKS.map(([code, when, tone, effect]) => (
                <TableRow key={code}>
                  <TableCell>
                    <Badge tone={tone} mono size="sm">{code}</Badge>
                  </TableCell>
                  <TableCell className="text-fg-1">{when}</TableCell>
                  <TableCell className="text-right text-fg-3">{effect}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <p className="m-0 text-sm text-fg-3">
          From <code className="font-mono text-[13px] text-fg-2">Session.validate</code>.
        </p>
      </Preview>
    </div>
  )
}
