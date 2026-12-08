import { Toggle, ToggleGroup, ToggleIcon } from "@namera-ai/ui/components/ui/toggle"
import { Icon } from "@namera-ai/ui/icons/icon"
import { CodeIcon, MailIcon, NotificationIcon, ShowIcon, UserIcon } from "@namera-ai/ui/icons/set"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "A button that stays pressed or not. Groups share one tab stop." }

export default function ToggleDemo() {
  return (
    <div className="grid gap-16">
      <Preview>
        <ToggleGroup aria-label="Show" multiple defaultValue={["mail", "people"]}>
          <Toggle value="mail">
            <ToggleIcon>
              <Icon icon={MailIcon} />
            </ToggleIcon>
            Mail
          </Toggle>
          <Toggle value="people">
            <ToggleIcon>
              <Icon icon={UserIcon} />
            </ToggleIcon>
            People
          </Toggle>
          <Toggle value="code">
            <ToggleIcon>
              <Icon icon={CodeIcon} />
            </ToggleIcon>
            Code
          </Toggle>
        </ToggleGroup>
      </Preview>
      <Preview label="Alone" className="gap-4">
        <Toggle aria-label="Notifications" defaultPressed>
          <ToggleIcon>
            <Icon icon={NotificationIcon} />
          </ToggleIcon>
        </Toggle>
        <Toggle aria-label="Show hidden files">
          <ToggleIcon>
            <Icon icon={ShowIcon} />
          </ToggleIcon>
        </Toggle>
        <Toggle tone="warn" defaultPressed>Paused</Toggle>
        <Toggle disabled>Disabled</Toggle>
      </Preview>
    </div>
  )
}
