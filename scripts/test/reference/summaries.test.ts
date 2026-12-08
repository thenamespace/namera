import { assert, describe, it } from "@effect/vitest"

import { referenceSummaries } from "../../reference/summaries.ts"

describe("referenceSummaries", () => {
  it("keeps every summary to one sentence that fits two lines of a share card", () => {
    for (const [page, summary] of referenceSummaries) {
      assert.match(page, /^(sdk|contracts)\/[a-z0-9-]+$/)
      assert.isAtMost(summary.length, 100, page)
      assert.match(summary, /^[A-Z].*\.$/, page)
    }
  })
})
