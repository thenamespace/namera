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
import { CodeIcon } from "@namera-ai/ui/icons/set"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "Nested items that expand and collapse, with optional checkboxes. Arrow keys open and close."
}

const FOLDERS = [
  {
    value: "app",
    name: "app",
    size: "2 files",
    files: [["layout", "tsx", "2 KB"], ["page", "tsx", "4 KB"]]
  },
  {
    value: "components",
    name: "components",
    size: "1 file",
    files: [["button", "tsx", "3 KB"]]
  },
  {
    value: "lib",
    name: "lib",
    size: "2 files",
    files: [["utils", "ts", ""], ["fetcher", "ts", ""]]
  }
] as const

function FileName({ name, ext }: { readonly name: string; readonly ext: string }) {
  return (
    <span className="font-mono text-[13px]">
      {name}
      <i className="text-fg-4 not-italic">.{ext}</i>
    </span>
  )
}

export default function TreeDemo() {
  return (
    <div className="grid gap-16">
      <Preview label="Files">
        <Tree
          aria-label="Files"
          defaultExpanded={["app"]}
          defaultValue="app.page"
          className="max-w-xl"
        >
          {FOLDERS.map((folder) => (
            <TreeItem key={folder.value} value={folder.value} label={folder.name}>
              <TreeItemLabel>
                <TreeItemIndicator />
                {folder.name}
                <TreeItemMeta>{folder.size}</TreeItemMeta>
              </TreeItemLabel>
              <TreeGroup>
                {folder.files.map(([name, ext, size]) => (
                  <TreeItem key={name} value={`${folder.value}.${name}`} label={name}>
                    <TreeItemLabel>
                      <Icon icon={CodeIcon} />
                      <FileName name={name} ext={ext} />
                      {size !== "" && <TreeItemMeta>{size}</TreeItemMeta>}
                    </TreeItemLabel>
                  </TreeItem>
                ))}
              </TreeGroup>
            </TreeItem>
          ))}
        </Tree>
      </Preview>
      <Preview label="Checkable · pick files">
        <Tree
          aria-label="Files to include"
          checkable
          mode="none"
          defaultExpanded={["components", "app"]}
          defaultChecked={["app.layout", "components"]}
          className="max-w-xl"
        >
          {FOLDERS.slice(0, 2).map((folder) => (
            <TreeItem key={folder.value} value={folder.value} label={folder.name}>
              <TreeItemLabel>
                <TreeItemIndicator />
                <TreeItemCheckbox />
                {folder.name}
              </TreeItemLabel>
              <TreeGroup>
                {folder.files.map(([name, ext]) => (
                  <TreeItem key={name} value={`${folder.value}.${name}`} label={name}>
                    <TreeItemLabel>
                      <TreeItemCheckbox />
                      <FileName name={name} ext={ext} />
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
