import { Icon } from "@namera-ai/ui/icons/icon"
import { SearchIcon } from "@namera-ai/ui/icons/set"
import { cn } from "@namera-ai/ui/lib/cn"
import type { ReactNode } from "react"
import { Artboard } from "../../features/social/artboard.tsx"
import { AvatarArt, AvatarCrop } from "../../features/social/avatar.tsx"
import { PixelFavicon, type PixelSize } from "../../features/social/pixel-mark.tsx"
import { Section } from "../../features/social/section.tsx"
import { type SpecRow, SpecSheet } from "../../features/social/spec-sheet.tsx"

export const meta = {
  description: "The lit mark on black. Each platform crops it differently."
}

const SPEC: ReadonlyArray<SpecRow> = [
  ["X avatar", "400 × 400", "shown as a circle, 48 px at least in the timeline"],
  ["GitHub org", "500 × 500", "rounded square crop"],
  ["Discord", "512 × 512", "circle, squircle when hovered"],
  ["Telegram", "640 × 640", "circle"],
  ["Mark width", "52% of the canvas", "optical centre 2% above the middle"],
  ["Favicon", "16, 32 and 48 px", "pixel-hinted, ICO and SVG"]
]

const VIOLET = "#8f7dff"

/** A mock-up panel: how the avatar sits in the platform's own UI. */
function Panel({ children, className }: { readonly children: ReactNode; readonly className?: string }) {
  return (
    <div
      className={cn(
        "grid content-start gap-5 rounded-2xl bg-ink-1 p-6 shadow-[inset_0_0_0_0.75px_var(--line-2)]",
        className
      )}
    >
      {children}
    </div>
  )
}

function Ladder({ children }: { readonly children: ReactNode }) {
  return <div className="flex flex-wrap items-end gap-5">{children}</div>
}

function Rung({ label, children }: { readonly label: number; readonly children: ReactNode }) {
  return (
    <figure className="m-0 grid justify-items-center gap-2">
      {children}
      <figcaption className="font-mono text-[11.5px] leading-none text-fg-3 tabular-nums">{label}</figcaption>
    </figure>
  )
}

function XContext() {
  return (
    <Panel className="md:col-span-2 md:grid-cols-[auto_minmax(0,1fr)] md:items-center md:gap-10">
      <Ladder>
        {[96, 48, 40, 32].map((size) => (
          <Rung key={size} label={size}>
            <AvatarCrop size={size} />
          </Rung>
        ))}
      </Ladder>
      <div className="flex gap-3 border-t border-line-1 pt-[18px] text-[14px] leading-[1.45] md:border-t-0 md:border-l md:pt-0 md:pl-8">
        <AvatarCrop size={40} />
        <div>
          <p className="m-0 flex flex-wrap gap-1.5">
            <b className="font-semibold text-fg-1">Namera</b>
            <span className="text-fg-3">@namera_ai</span>
            <span className="text-fg-3">2h</span>
          </p>
          <p className="m-0 text-fg-1">Revoke a session on every chain with one signature.</p>
        </div>
      </div>
    </Panel>
  )
}

function GitHubContext() {
  return (
    <Panel>
      <Ladder>
        {([[120, 14], [48, 6], [32, 5], [20, 4]] as const).map(([size, radius]) => (
          <Rung key={size} label={size}>
            <AvatarCrop size={size} radius={radius} art={500} mark={0.5} />
          </Rung>
        ))}
      </Ladder>
      <div className="flex items-center gap-3.5 border-t border-line-1 pt-[18px]">
        <AvatarCrop size={64} radius={10} art={500} mark={0.5} />
        <div className="grid min-w-0 gap-0.5">
          <b className="font-sans text-[18px] leading-[1.3] font-semibold text-fg-1">Namera</b>
          <span className="text-[13px] text-fg-3">Scoped session keys for AI agents, namera.ai</span>
        </div>
      </div>
    </Panel>
  )
}

function DiscordContext() {
  const other = "grid size-12 place-items-center rounded-full bg-ink-4 font-sans text-[16px] font-medium text-fg-2"
  return (
    <div
      aria-label="Discord server list"
      className="flex flex-wrap items-center gap-2.5 rounded-xl bg-ink-1 p-3.5 shadow-[inset_0_0_0_0.75px_var(--line-2)]"
    >
      <span className={other}>E</span>
      <span className={other}>V</span>
      <span className="relative grid">
        <AvatarCrop size={48} radius="32%" art={512} mark={0.5} tint={VIOLET} />
        <i className="absolute inset-x-2.5 -bottom-3.5 h-1 rounded-t bg-fg-1" />
      </span>
      <span className={other}>B</span>
      <span className="h-8 w-px bg-line-2" />
      <span className={cn(other, "font-mono text-[18px]")}>#</span>
    </div>
  )
}

const CHATS = [
  { name: "Namera", message: "v2.0.0-rc.2 is out: Grant.revokeAll, GrantRequest and more", time: "14:02", ours: true },
  { name: "Agents", message: "Session 0x7a3f…c91e expires in 2 days", time: "Tue", ours: false }
] as const

function TelegramContext() {
  return (
    <div className="grid overflow-hidden rounded-xl bg-ink-1 shadow-[inset_0_0_0_0.75px_var(--line-2)]">
      <div className="m-2.5 flex h-8 items-center gap-2 rounded-2xl bg-ink-3 px-3 text-[13px] text-fg-3">
        <Icon icon={SearchIcon} size={14} />
        Search
      </div>
      {CHATS.map((chat) => (
        <div key={chat.name} className={cn("flex items-center gap-3 px-3.5 py-2.5", chat.ours && "bg-ink-3/60")}>
          {chat.ours ?
            <AvatarCrop size={48} art={640} mark={0.5} /> :
            (
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-ink-4 text-[18px] font-medium text-fg-2">
                A
              </span>
            )}
          <div className="min-w-0 flex-1 text-[13.5px] leading-[1.45]">
            <p className="m-0 flex justify-between gap-2 text-fg-1">
              <b className="font-semibold">{chat.name}</b>
              <span className="text-[12px] text-fg-3 tabular-nums">{chat.time}</span>
            </p>
            <p className="m-0 truncate text-fg-3">{chat.message}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

const FAVICONS: ReadonlyArray<readonly [PixelSize, number]> = [[16, 10], [32, 5], [48, 10 / 3]]

function Favicons() {
  return (
    <Panel className="gap-7 p-7">
      <div className="flex max-w-[480px] gap-0.5 overflow-hidden rounded-t-xl bg-ink-3 px-1.5 pt-1.5">
        {[["Namera docs", true], ["Grant review", false]].map(([title, on]) => (
          <span
            key={String(title)}
            className={cn(
              "flex h-[34px] min-w-0 flex-1 items-center gap-2 rounded-t-[9px] px-3 text-[12.5px] whitespace-nowrap",
              on === true ? "bg-ink-5 text-fg-1" : "text-fg-3"
            )}
          >
            <PixelFavicon px={16} />
            {title}
          </span>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-9">
        {FAVICONS.map(([px]) => (
          <figure key={px} className="m-0 grid justify-items-center gap-2.5">
            <PixelFavicon px={px} />
            <figcaption className="font-mono text-[11.5px] leading-none text-fg-3 tabular-nums">
              {px} px, real size
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-9">
        {FAVICONS.map(([px, scale]) => (
          <figure key={px} className="m-0 grid gap-2.5">
            <PixelFavicon px={px} scale={scale} grid />
            <figcaption className="font-mono text-[11.5px] leading-none text-fg-3 tabular-nums">
              {px} × {px} grid
            </figcaption>
          </figure>
        ))}
      </div>
    </Panel>
  )
}

export default function ProfilesDemo() {
  return (
    <div className="grid gap-20">
      <Section title="X" className="items-start gap-7 md:grid-cols-2">
        <Artboard name="Avatar" file="namera-x-avatar" w={400} h={400} max={360} note="Source">
          <AvatarArt size={400} />
        </Artboard>
        <Artboard
          name="As X shows it"
          file="namera-x-avatar-circle"
          w={400}
          h={400}
          max={360}
          shape="circle"
          note="Circle crop"
        >
          <AvatarArt size={400} />
        </Artboard>
        <XContext />
      </Section>

      <Section title="GitHub" className="items-start gap-7 md:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
        <Artboard name="Org avatar" file="namera-github-avatar" w={500} h={500} max={360} note="Mark at 50%">
          <AvatarArt size={500} mark={0.5} />
        </Artboard>
        <GitHubContext />
      </Section>

      <Section
        title="Discord and Telegram"
        note="Discord gets one violet bounce. Telegram keeps the plain mark."
        className="items-start gap-7 md:grid-cols-2"
      >
        <div className="grid content-start gap-5">
          <Artboard name="Discord server" file="namera-discord-avatar" w={512} h={512} shape="circle" max={300}>
            <AvatarArt size={512} mark={0.5} tint={VIOLET} />
          </Artboard>
          <DiscordContext />
        </div>
        <div className="grid content-start gap-5">
          <Artboard name="Telegram channel" file="namera-telegram-avatar" w={640} h={640} shape="circle" max={300}>
            <AvatarArt size={640} mark={0.5} />
          </Artboard>
          <TelegramContext />
        </div>
      </Section>

      <Section title="Favicon" note="Redrawn on the pixel grid. Real size first, then magnified.">
        <Favicons />
        <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] items-end gap-7">
          {FAVICONS.map(([px]) => (
            <Artboard key={px} name="Favicon" file={`namera-favicon-${px}`} w={px} h={px} max={240} shape="flat" clear>
              <PixelFavicon px={px} />
            </Artboard>
          ))}
        </div>
      </Section>

      <SpecSheet title="Namera profile images" rows={SPEC} />
    </div>
  )
}
