import { Toggle, ToggleGroup, ToggleIcon } from "@namera-ai/ui/components/ui/toggle"
import { Icon } from "@namera-ai/ui/icons/icon"
import { AllowedIcon, BlockedIcon, CodeIcon, NotificationIcon, PasskeyIcon } from "@namera-ai/ui/icons/set"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Pressed or not: quiet ink, glass while pressed. Groups share one tab stop." }

export default function ToggleDemo() {
  return (
    <div className="grid gap-6">
      <Preview>
        <ToggleGroup aria-label="Show events" multiple defaultValue={["allowed", "denied"]}>
          <Toggle value="allowed">
            <ToggleIcon>
              <Icon icon={AllowedIcon} />
            </ToggleIcon>
            Allowed
          </Toggle>
          <Toggle value="denied">
            <ToggleIcon>
              <Icon icon={BlockedIcon} />
            </ToggleIcon>
            Denied
          </Toggle>
          <Toggle value="raw">
            <ToggleIcon>
              <Icon icon={CodeIcon} />
            </ToggleIcon>
            Calldata
          </Toggle>
        </ToggleGroup>
      </Preview>
      <Preview label="Alone" className="gap-4">
        <Toggle aria-label="Mute alerts" defaultPressed>
          <ToggleIcon>
            <Icon icon={NotificationIcon} />
          </ToggleIcon>
        </Toggle>
        <Toggle aria-label="Require passkey">
          <ToggleIcon>
            <Icon icon={PasskeyIcon} />
          </ToggleIcon>
        </Toggle>
        <Toggle tone="warn" defaultPressed>Paused</Toggle>
        <Toggle disabled>Disabled</Toggle>
      </Preview>
    </div>
  )
}
