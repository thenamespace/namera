import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuShortcut,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger
} from "@namera-ai/ui/components/ui/menu"
import { Menubar } from "@namera-ai/ui/components/ui/menubar"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "A row of app menus behind one tab stop. Arrow keys move between them." }

export default function MenubarDemo() {
  return (
    <div className="grid gap-16">
      <Preview>
        <Menubar aria-label="Editor">
          <Menu>
            <MenuTrigger>File</MenuTrigger>
            <MenuContent>
              <MenuItem value="new" shortcut="mod+n">
                New file<MenuShortcut />
              </MenuItem>
              <MenuItem value="open">Open…</MenuItem>
              <MenuSub>
                <MenuSubTrigger>Export</MenuSubTrigger>
                <MenuSubContent>
                  <MenuItem value="pdf">PDF</MenuItem>
                  <MenuItem value="png">PNG image</MenuItem>
                </MenuSubContent>
              </MenuSub>
              <MenuSeparator />
              <MenuItem value="delete" destructive>Move to trash…</MenuItem>
            </MenuContent>
          </Menu>
          <Menu>
            <MenuTrigger>Edit</MenuTrigger>
            <MenuContent>
              <MenuItem value="undo">Undo</MenuItem>
              <MenuItem value="redo">Redo</MenuItem>
              <MenuItem value="find">Find…</MenuItem>
            </MenuContent>
          </Menu>
          <Menu>
            <MenuTrigger>View</MenuTrigger>
            <MenuContent>
              <MenuCheckboxItem value="ruler" defaultChecked>Show ruler</MenuCheckboxItem>
              <MenuCheckboxItem value="grid">Show grid</MenuCheckboxItem>
            </MenuContent>
          </Menu>
        </Menubar>
      </Preview>
    </div>
  )
}
