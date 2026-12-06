import { AgentAvatar, AvatarGroup, OwnerAvatar } from "@namera-ai/ui/components/ui/avatar"
import { Icon } from "@namera-ai/ui/icons/icon"
import { PasskeyIcon } from "@namera-ai/ui/icons/set"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "Owners are circles lit from an identicon of their address. Agents are squircles lit from below."
}

const ADA = "0x7a3f9b21c0d4e5f6a7b8c9d0e1f2a3b4c5d6c91e"
const AGENTS = ["research-agent", "trader", "payroll", "scout", "dca-bot", "rebalancer"]

export default function AvatarDemo() {
  return (
    <div className="grid gap-6">
      <Preview label="Owners · sizes" className="gap-8">
        {([20, 24, 32, 40, 56, 72] as const).map((size, index) => (
          <OwnerAvatar key={size} size={size} address={`0x${index}${ADA.slice(3)}`} />
        ))}
      </Preview>
      <Preview label="States" className="gap-8">
        <OwnerAvatar size={40} name="Ada Okafor" address={ADA} passkey passkeyIcon={<Icon icon={PasskeyIcon} />} />
        <OwnerAvatar size={40} name="Ada Okafor" address={ADA} src={null} status="allow" />
        <OwnerAvatar size={40} address={ADA} pending />
        <AgentAvatar size={40} name="research-agent" tint="var(--tint-blue)" status="active" live />
        <AgentAvatar size={40} name="trader" tint="var(--tint-violet)" status="allow" />
        <AgentAvatar size={56} name="checkout-bot" tint="var(--tint-teal)" status="warn" />
        <AgentAvatar size={40} name="scout" status="deny" />
      </Preview>
      <Preview label="Group · hover to fan out" className="gap-10">
        <AvatarGroup max={4}>
          {AGENTS.map((name) => <AgentAvatar key={name} name={name} />)}
        </AvatarGroup>
        <AvatarGroup size={40}>
          <OwnerAvatar size={40} name="Ada Okafor" address={ADA} />
          <OwnerAvatar size={40} address="0x52c9e4b1a2f3d4c5b6a7980112233445566778aa" />
          <AgentAvatar size={40} name="trader" />
        </AvatarGroup>
      </Preview>
    </div>
  )
}
