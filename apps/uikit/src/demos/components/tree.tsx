import {
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemCheckbox,
  TreeItemIndicator,
  TreeItemLabel,
  TreeItemMeta
} from "@namera-ai/ui/components/ui/tree"
import { Icon } from "@namera-ai/ui/icons/icon"
import { CodeIcon, PolicyIcon } from "@namera-ai/ui/icons/set"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "What a session may call: each contract, then its functions. Arrow keys open and close."
}

const CONTRACTS = [
  {
    value: "usdc",
    name: "USDC",
    address: "0x8335…2913",
    functions: [["transfer", "address to, uint256 amount", "≤ 50 / day"], [
      "approve",
      "address spender, uint256 amount",
      "router only"
    ]]
  },
  {
    value: "router",
    name: "Uniswap router",
    address: "0x2626…e481",
    functions: [["exactInputSingle", "ExactInputSingleParams params", "60 / hour"]]
  },
  {
    value: "weth",
    name: "WETH",
    address: "0x4200…0006",
    functions: [["deposit", "", ""], ["withdraw", "uint256 wad", ""]]
  }
] as const

function FunctionName({ name, args }: { readonly name: string; readonly args: string }) {
  return (
    <span className="font-mono text-[13px]">
      {name}
      <i className="text-fg-4 not-italic">({args})</i>
    </span>
  )
}

export default function TreeDemo() {
  return (
    <div className="grid gap-6">
      <Preview label="Policies per contract" className="block p-6">
        <Tree
          aria-label="Policies"
          defaultExpanded={["usdc"]}
          defaultValue="usdc.transfer"
          className="mx-auto max-w-xl"
        >
          {CONTRACTS.map((contract) => (
            <TreeItem key={contract.value} value={contract.value} label={contract.name}>
              <TreeItemLabel>
                <TreeItemIndicator />
                <Icon icon={PolicyIcon} />
                {contract.name}
                <TreeItemMeta>{contract.address}</TreeItemMeta>
              </TreeItemLabel>
              <TreeGroup>
                {contract.functions.map(([name, args, limit]) => (
                  <TreeItem key={name} value={`${contract.value}.${name}`} label={name}>
                    <TreeItemLabel>
                      <Icon icon={CodeIcon} />
                      <FunctionName name={name} args={args} />
                      {limit !== "" && <TreeItemMeta>{limit}</TreeItemMeta>}
                    </TreeItemLabel>
                  </TreeItem>
                ))}
              </TreeGroup>
            </TreeItem>
          ))}
        </Tree>
      </Preview>
      <Preview label="Checkable · grant a subset" className="block p-6">
        <Tree
          aria-label="Functions to grant"
          checkable
          mode="none"
          defaultExpanded={["router", "usdc"]}
          defaultChecked={["usdc.transfer", "router"]}
          className="mx-auto max-w-xl"
        >
          {CONTRACTS.slice(0, 2).map((contract) => (
            <TreeItem key={contract.value} value={contract.value} label={contract.name}>
              <TreeItemLabel>
                <TreeItemIndicator />
                <TreeItemCheckbox />
                {contract.name}
              </TreeItemLabel>
              <TreeGroup>
                {contract.functions.map(([name, args]) => (
                  <TreeItem key={name} value={`${contract.value}.${name}`} label={name}>
                    <TreeItemLabel>
                      <TreeItemCheckbox />
                      <FunctionName name={name} args={args} />
                    </TreeItemLabel>
                  </TreeItem>
                ))}
              </TreeGroup>
            </TreeItem>
          ))}
        </Tree>
      </Preview>
    </div>
  )
}
