import { Robot01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Avatar as UIAvatar,
  AvatarFallback as UIAvatarFallback,
  AvatarImage as UIAvatarImage
} from "@ui-sdk/react/avatar"
import { Children, type ComponentProps, type CSSProperties, isValidElement, type ReactNode } from "react"
import { cn } from "../../lib/cn.ts"

export type AvatarSize = 20 | 24 | 32 | 40 | 56 | 72

export interface AvatarProps extends Omit<ComponentProps<typeof UIAvatar>, "className"> {
  readonly className?: string
  /** Box size in px. */
  readonly size?: AvatarSize
  /** `owner` is a circle (a person or account), `agent` a squircle lit from below. */
  readonly kind?: "owner" | "agent"
  /** Light under an agent's glyph. White unless the agent has a tint. */
  readonly tint?: string
  /** Breathes while its image or identity is still resolving. */
  readonly pending?: boolean
}

/** An owner or an agent. Image with a fallback, on ui-sdk's Avatar. */
export function Avatar({ className, size = 32, kind = "owner", tint, pending, style, ...props }: AvatarProps) {
  return (
    <UIAvatar
      data-kind={kind}
      data-pending={pending === true ? "" : undefined}
      className={cn(
        "group/avatar relative isolate inline-grid size-(--avatar-size) shrink-0 place-items-center select-none",
        "rounded-full bg-linear-to-b from-ink-5 to-ink-3 text-fg-1",
        "font-sans text-[calc(var(--avatar-size)*0.38)] leading-none font-medium tracking-[-0.02em]",
        "shadow-[inset_0_0_0_0.75px_var(--line-3),inset_0_1px_0_rgb(255_255_255/0.08),0_1px_2px_rgb(0_0_0/0.5)]",
        "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit]",
        "after:shadow-[inset_0_0_0_0.75px_rgb(255_255_255/0.12),inset_0_1px_0_rgb(255_255_255/0.1)]",
        "data-[loading-status=loading]:animate-pulse data-pending:animate-pulse motion-reduce:animate-none",
        kind === "agent" && [
          "rounded-[30%] bg-linear-160 from-[#26262c] to-[#0d0d10]",
          "before:absolute before:inset-0 before:-z-1 before:rounded-[inherit]",
          "before:bg-[radial-gradient(80%_70%_at_50%_115%,color-mix(in_srgb,var(--avatar-tint)_70%,transparent),transparent_72%)]"
        ],
        className
      )}
      style={{
        ...({ "--avatar-size": `${size}px` } as CSSProperties),
        ...(tint === undefined ? {} : ({ "--avatar-tint": tint } as CSSProperties)),
        ...(typeof style === "object" ? style : {})
      }}
      {...props}
    />
  )
}

export function AvatarImage({ className, ...props }: ComponentProps<typeof UIAvatarImage>) {
  return (
    <UIAvatarImage
      className={cn(
        "absolute inset-0 size-full rounded-[inherit] object-cover",
        "transition-[opacity,filter] duration-(--duration-base) ease-glide",
        "data-[loading-status=loading]:opacity-0 data-[loading-status=loading]:blur-xs",
        typeof className === "string" ? className : undefined
      )}
      {...props}
    />
  )
}

export function AvatarFallback({ className, ...props }: ComponentProps<typeof UIAvatarFallback>) {
  return (
    <UIAvatarFallback
      className={cn(
        "grid size-full place-items-center overflow-hidden rounded-[inherit] [&_svg]:size-[52%]",
        "group-data-[kind=agent]/avatar:[&_svg]:size-[46%]",
        "group-data-[kind=agent]/avatar:[&_svg]:drop-shadow-[0_0_6px_color-mix(in_srgb,var(--avatar-tint)_60%,transparent)]",
        typeof className === "string" ? className : undefined
      )}
      {...props}
    />
  )
}

export type AvatarTone = "allow" | "deny" | "active" | "warn" | "idle"

const statusTone: Record<AvatarTone, string> = {
  allow: "bg-allow shadow-[0_0_0_2px_var(--ink-1),0_0_8px_var(--allow)]",
  active: "bg-active shadow-[0_0_0_2px_var(--ink-1),0_0_8px_var(--active)]",
  warn: "bg-warn shadow-[0_0_0_2px_var(--ink-1),0_0_8px_var(--warn)]",
  deny: "bg-deny shadow-[0_0_0_2px_var(--ink-1)]",
  idle: "bg-fg-3 shadow-[0_0_0_2px_var(--ink-1)]"
}

export interface AvatarStatusProps extends ComponentProps<"span"> {
  readonly tone?: AvatarTone
  /** Pings while the agent is acting. */
  readonly live?: boolean
}

/** A state dot on the avatar's corner. Decorative: say the state in text too. */
export function AvatarStatus({ tone = "idle", live, className, ...props }: AvatarStatusProps) {
  return (
    <span
      aria-hidden="true"
      data-slot="avatar-status"
      data-tone={tone}
      className={cn(
        "absolute -right-px -bottom-px z-2 size-[clamp(8px,calc(var(--avatar-size)*0.24),14px)] rounded-full",
        "group-data-[kind=agent]/avatar:-right-0.5 group-data-[kind=agent]/avatar:-bottom-0.5",
        statusTone[tone],
        live === true
          && "after:absolute after:inset-0 after:animate-ping after:rounded-[inherit] after:bg-inherit motion-reduce:after:animate-none",
        className
      )}
      {...props}
    />
  )
}

/** A small badge on the corner, such as a passkey glyph. Give it an `aria-label`. */
export function AvatarBadge({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="avatar-badge"
      className={cn(
        "absolute -right-[5px] -bottom-[5px] z-2 grid size-[18px] place-items-center rounded-md bg-ink-4 text-fg-1",
        "shadow-[0_0_0_2px_var(--ink-1),inset_0_0_0_0.75px_var(--line-3)] [&_svg]:size-[11px]",
        className
      )}
      {...props}
    />
  )
}

export interface AvatarGroupProps extends ComponentProps<"div"> {
  /** Size of the avatars in the group, for the overlap. */
  readonly size?: AvatarSize
  /** Shown avatars; the rest collapse into a count. */
  readonly max?: number
}

/** Overlapping avatars that fan out on hover, with a `+n` count past `max`. */
export function AvatarGroup({ size = 32, max, className, style, children, ...props }: AvatarGroupProps) {
  const avatars = Children.toArray(children).filter(isValidElement)
  const shown = max === undefined ? avatars : avatars.slice(0, max)
  const rest = avatars.length - shown.length
  return (
    <div
      data-slot="avatar-group"
      className={cn("group/avatars flex items-center", className)}
      style={{ "--avatar-size": `${size}px`, ...style } as CSSProperties}
      {...props}
    >
      {shown.map((avatar, index) => <AvatarGroupSlot key={avatar.key ?? index} index={index}>{avatar}
      </AvatarGroupSlot>)}
      {rest > 0 && (
        <AvatarGroupSlot index={shown.length}>
          <span
            className="grid size-(--avatar-size) place-items-center rounded-full bg-ink-3 font-sans text-[11.5px] leading-none font-medium text-fg-2 tabular-nums shadow-[0_0_0_2.5px_var(--ink-1),inset_0_0_0_0.75px_var(--line-3)]"
            aria-label={`${rest} more`}
          >
            +{rest}
          </span>
        </AvatarGroupSlot>
      )}
    </div>
  )
}

function AvatarGroupSlot({ index, children }: { readonly index: number; readonly children: ReactNode }) {
  return (
    <span
      className={cn(
        "flex transition-transform duration-(--duration-base) ease-spring not-first:-ml-[calc(var(--avatar-size)*0.28)]",
        "group-hover/avatars:translate-x-[calc(var(--avatar-index)*4px)] motion-reduce:group-hover/avatars:translate-x-0",
        "[&>[data-slot=avatar]]:shadow-[0_0_0_2.5px_var(--ink-1),inset_0_0_0_0.75px_var(--line-3)]"
      )}
      style={{ "--avatar-index": index } as CSSProperties}
    >
      {children}
    </span>
  )
}

const hash = (seed: string): number => {
  let h = 2166136261
  for (const char of seed) h = Math.imul(h ^ char.charCodeAt(0), 16777619)
  return h >>> 0
}

/**
 * A greyscale light-pool identicon for an address or name, as an SVG data URI: light only, never a hue, so it
 * never reads as a state colour.
 */
export const identicon = (seed: string): string => {
  const h = hash(seed.toLowerCase())
  const pick = (shift: number, lo: number, hi: number) => lo + (((h >>> shift) & 255) / 255) * (hi - lo)
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><defs>`
    + `<radialGradient id='a' cx='${pick(0, 10, 90)}%' cy='${pick(8, 10, 60)}%' r='70%'>`
    + `<stop offset='0' stop-color='#fff' stop-opacity='${pick(4, 0.55, 0.95).toFixed(2)}'/>`
    + `<stop offset='1' stop-color='#fff' stop-opacity='0'/></radialGradient>`
    + `<radialGradient id='b' cx='${pick(16, 20, 90)}%' cy='${pick(24, 50, 95)}%' r='60%'>`
    + `<stop offset='0' stop-color='#cfd6e6' stop-opacity='${pick(12, 0.2, 0.5).toFixed(2)}'/>`
    + `<stop offset='1' stop-color='#cfd6e6' stop-opacity='0'/></radialGradient></defs>`
    + `<rect width='64' height='64' fill='#121215'/><rect width='64' height='64' fill='url(#b)'/>`
    + `<rect width='64' height='64' fill='url(#a)'/></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

const initialsOf = (name: string | undefined, address: string): string =>
  name === undefined
    ? address.slice(2, 4).toUpperCase()
    : name.split(/\s+/).map((word) => word[0]).join("").slice(0, 2).toUpperCase()

export interface OwnerAvatarProps extends Omit<AvatarProps, "kind" | "children"> {
  /** The owner's address; seeds the identicon. */
  readonly address: string
  readonly name?: string
  /** A real picture; the identicon is used without one. `null` shows initials only. */
  readonly src?: string | null
  readonly status?: AvatarTone
  /** Shows the passkey badge. */
  readonly passkey?: boolean
  readonly passkeyIcon?: ReactNode
}

/** An owner: a circle, an identicon from the address, initials while it loads or if it fails. */
export function OwnerAvatar(
  { address, name, src, status, passkey, passkeyIcon, ...props }: OwnerAvatarProps
) {
  const label = name ?? address
  return (
    <Avatar {...props}>
      {src !== null && <AvatarImage src={src ?? identicon(address)} alt={label} />}
      <AvatarFallback>
        <span aria-hidden="true">{initialsOf(name, address)}</span>
        <span className="sr-only">{label}</span>
      </AvatarFallback>
      {passkey === true && <AvatarBadge aria-label="Passkey owner">{passkeyIcon}</AvatarBadge>}
      {status !== undefined && <AvatarStatus tone={status} />}
    </Avatar>
  )
}

export interface AgentAvatarProps extends Omit<AvatarProps, "kind" | "children"> {
  readonly name: string
  /** The glyph; a robot by default. */
  readonly icon?: ReactNode
  readonly status?: AvatarTone
  readonly live?: boolean
}

/** An agent: a squircle, light from below, a glyph. */
export function AgentAvatar({ name, icon, status, live, tint = "#ffffff", ...props }: AgentAvatarProps) {
  return (
    <Avatar kind="agent" tint={tint} {...props}>
      <AvatarFallback>
        {icon ?? <HugeiconsIcon icon={Robot01Icon} strokeWidth={1.6} aria-hidden="true" />}
        <span className="sr-only">{name}</span>
      </AvatarFallback>
      {status !== undefined && <AvatarStatus tone={status} live={live === true} />}
    </Avatar>
  )
}
