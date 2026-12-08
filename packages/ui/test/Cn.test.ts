import { describe, expect, it } from "@effect/vitest"
import { cn } from "@namera-ai/ui/lib/cn"

describe("cn", () => {
  it("keeps a theme text size next to a text colour", () => {
    expect(cn("text-label", "text-fg-3")).toBe("text-label text-fg-3")
  })

  it("lets the later of two theme text sizes win", () => {
    expect(cn("text-title", "text-label")).toBe("text-label")
  })
})
