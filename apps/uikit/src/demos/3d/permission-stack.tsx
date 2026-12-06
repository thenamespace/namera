import { PermissionStack } from "@namera-ai/ui/three/permission-stack"

export const meta = {
  description: "Scroll it: the layers separate, a 25 USDC transfer passes, a 900 USDC transfer stops at policy."
}

// Not in a Preview: the sticky stage needs the page as its scroll container.
export default function PermissionStackDemo() {
  return <PermissionStack />
}
