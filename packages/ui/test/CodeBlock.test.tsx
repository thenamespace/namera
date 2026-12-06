import { describe, expect, it } from "@effect/vitest"
import { CodeBlock, CodeTabs } from "@namera-ai/ui/code/code-block"
import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { checkPattern } from "@ui-sdk/core/testing"

const code = `const session = Session.from({ signer })`

describe("CodeBlock", () => {
  it("copies its code to the clipboard and announces it", async () => {
    const user = userEvent.setup()
    render(<CodeBlock title="session.ts" lang="ts" code={`\n${code}\n`} />)

    await user.click(screen.getByRole("button", { name: "Copy code" }))

    expect(await navigator.clipboard.readText()).toBe(code)
    expect(screen.getByRole("button", { name: "Copied" }).hasAttribute("data-copied")).toBe(true)
    expect(screen.getByRole("status").textContent).toBe("Copied to clipboard")
  })

  it("copies the selected file of a tab set", async () => {
    const user = userEvent.setup()
    render(
      <CodeTabs
        label="Files"
        files={[
          { name: "session.ts", code },
          { name: "grant.ts", code: "const grant = await Grant.create({ account, session })" }
        ]}
      />
    )

    await checkPattern(screen.getByRole("tablist").parentElement!, "tabs")
    await user.click(screen.getByRole("tab", { name: "session.ts" }))
    await user.keyboard("{ArrowRight}")
    expect(screen.getByRole("tab", { name: "grant.ts" }).getAttribute("aria-selected")).toBe("true")

    await user.click(screen.getByRole("button", { name: "Copy code" }))
    expect(await navigator.clipboard.readText()).toBe("const grant = await Grant.create({ account, session })")
  })
})
