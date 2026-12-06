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

export const meta = { description: "An app's menus behind one tab stop. Arrow keys move between them." }

export default function MenubarDemo() {
  return (
    <div className="grid gap-6">
      <Preview>
        <Menubar aria-label="Console">
          <Menu>
            <MenuTrigger>Session</MenuTrigger>
            <MenuContent>
              <MenuItem value="new" shortcut="mod+shift+n">
                New session<MenuShortcut />
              </MenuItem>
              <MenuItem value="import">Import grant…</MenuItem>
              <MenuSub>
                <MenuSubTrigger>Export</MenuSubTrigger>
                <MenuSubContent>
                  <MenuItem value="json">Grant token</MenuItem>
                  <MenuItem value="ts">Grant.toAccount snippet</MenuItem>
                </MenuSubContent>
              </MenuSub>
              <MenuSeparator />
              <MenuItem value="revoke" destructive>Revoke all…</MenuItem>
            </MenuContent>
          </Menu>
          <Menu>
            <MenuTrigger>Policy</MenuTrigger>
            <MenuContent>
              <MenuItem value="spend">Policy.spend</MenuItem>
              <MenuItem value="function">Policy.function</MenuItem>
              <MenuItem value="gas">Policy.gas</MenuItem>
            </MenuContent>
          </Menu>
          <Menu>
            <MenuTrigger>View</MenuTrigger>
            <MenuContent>
              <MenuCheckboxItem value="denied" defaultChecked>Denied calls</MenuCheckboxItem>
              <MenuCheckboxItem value="testnets">Testnets</MenuCheckboxItem>
            </MenuContent>
          </Menu>
        </Menubar>
      </Preview>
    </div>
  )
}
