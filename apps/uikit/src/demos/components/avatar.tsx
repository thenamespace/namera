import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
  AvatarStatus,
  identicon
} from "@namera-ai/ui/components/ui/avatar"
import { Icon } from "@namera-ai/ui/icons/icon"
import { CheckIcon, UserIcon } from "@namera-ai/ui/icons/set"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "An image of a person or team, with initials as the fallback. Circles or rounded squares."
}

const PEOPLE = ["Olivia Martin", "Jackson Lee", "Isabella Nguyen", "William Kim", "Sofia Davis", "Liam Johnson"]

const initials = (name: string) => name.split(" ").map((word) => word[0]).join("")

export default function AvatarDemo() {
  return (
    <div className="grid gap-16">
      <Preview label="Sizes" className="gap-8">
        {([20, 24, 32, 40, 56, 72] as const).map((size, index) => (
          <Avatar key={size} size={size}>
            <AvatarImage src={identicon(PEOPLE[index]!)} alt={PEOPLE[index]!} />
            <AvatarFallback>{initials(PEOPLE[index]!)}</AvatarFallback>
          </Avatar>
        ))}
      </Preview>
      <Preview label="States" className="gap-8">
        <Avatar size={40}>
          <AvatarFallback>OM</AvatarFallback>
          <AvatarBadge aria-label="Verified">
            <Icon icon={CheckIcon} />
          </AvatarBadge>
        </Avatar>
        <Avatar size={40}>
          <AvatarFallback>JL</AvatarFallback>
          <AvatarStatus tone="allow" />
        </Avatar>
        <Avatar size={40} pending>
          <AvatarFallback />
        </Avatar>
        <Avatar size={40} kind="agent">
          <AvatarFallback>
            <Icon icon={UserIcon} />
          </AvatarFallback>
          <AvatarStatus tone="active" live />
        </Avatar>
        <Avatar size={40} kind="agent">
          <AvatarFallback>AC</AvatarFallback>
          <AvatarStatus tone="warn" />
        </Avatar>
        <Avatar size={56} kind="agent">
          <AvatarFallback>DS</AvatarFallback>
          <AvatarStatus tone="deny" />
        </Avatar>
      </Preview>
      <Preview label="Group · hover to fan out" className="gap-10">
        <AvatarGroup max={4}>
          {PEOPLE.map((name) => (
            <Avatar key={name}>
              <AvatarImage src={identicon(name)} alt={name} />
              <AvatarFallback>{initials(name)}</AvatarFallback>
            </Avatar>
          ))}
        </AvatarGroup>
        <AvatarGroup size={40}>
          {PEOPLE.slice(0, 3).map((name) => (
            <Avatar key={name} size={40}>
              <AvatarFallback>{initials(name)}</AvatarFallback>
            </Avatar>
          ))}
        </AvatarGroup>
      </Preview>
    </div>
  )
}
