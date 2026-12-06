import { describe, expect, it } from "@effect/vitest"
import { Tree, TreeGroup, TreeItem, TreeItemIndicator, TreeItemLabel } from "@namera-ai/ui/components/ui/tree"
import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { checkPattern } from "@ui-sdk/core/testing"

const PolicyTree = () => (
  <Tree aria-label="Policies">
    <TreeItem value="usdc">
      <TreeItemLabel>
        <TreeItemIndicator />
        USDC
      </TreeItemLabel>
      <TreeGroup>
        <TreeItem value="usdc.transfer">
          <TreeItemLabel>transfer</TreeItemLabel>
        </TreeItem>
        <TreeItem value="usdc.approve">
          <TreeItemLabel>approve</TreeItemLabel>
        </TreeItem>
      </TreeGroup>
    </TreeItem>
    <TreeItem value="router">
      <TreeItemLabel>
        <TreeItemIndicator />
        Uniswap router
      </TreeItemLabel>
      <TreeGroup>
        <TreeItem value="router.swap">
          <TreeItemLabel>exactInputSingle</TreeItemLabel>
        </TreeItem>
      </TreeGroup>
    </TreeItem>
  </Tree>
)

describe("Tree", () => {
  it("follows the tree pattern", async () => {
    render(<PolicyTree />)
    await checkPattern(screen.getByRole("tree"), "tree")
  })

  it("expands a contract with Right Arrow, enters its functions, and collapses with Left", async () => {
    const user = userEvent.setup()
    render(<PolicyTree />)
    const usdc = screen.getByRole("treeitem", { name: "USDC" })
    expect(screen.queryByRole("treeitem", { name: "transfer" })).toBeNull()

    await user.tab()
    expect(document.activeElement).toBe(usdc)
    await user.keyboard("{ArrowRight}")
    expect(usdc.getAttribute("aria-expanded")).toBe("true")
    expect(screen.getByRole("treeitem", { name: "transfer" })).toBeDefined()

    await user.keyboard("{ArrowRight}")
    expect(document.activeElement).toBe(screen.getByRole("treeitem", { name: "transfer" }))

    await user.keyboard("{ArrowLeft}{ArrowLeft}")
    expect(document.activeElement).toBe(usdc)
    expect(usdc.getAttribute("aria-expanded")).toBe("false")
  })
})
