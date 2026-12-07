import type { ReactNode } from "react"
import { LitMark } from "./art.tsx"

// Reply, repost, like and views, drawn as X draws them (the kit's icon set has no social actions).
const ACTIONS = [
  ["Reply", "M21 12a9 9 0 0 1-13.5 7.8L3 21l1.2-4.5A9 9 0 1 1 21 12Z"],
  ["Repost", "m17 2 4 4-4 4M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v1a4 4 0 0 1-4 4H3"],
  [
    "Like",
    "M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"
  ],
  ["Views", "M18 20V10M12 20V4M6 20v-6"]
] as const

/** A post in the X timeline, 600 px wide at most, with the asset as its media. */
export function XPost(
  { text, time, children }: { readonly text: string; readonly time: string; readonly children: ReactNode }
) {
  return (
    <article className="flex gap-3 px-4 pt-3.5 pb-2.5 font-sans not-first:border-t not-first:border-line-2">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[radial-gradient(70%_55%_at_50%_0%,rgb(255_255_255/0.1),transparent_70%),#000] shadow-[inset_0_0_0_0.75px_var(--line-2)]">
        <LitMark size={26} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="m-0 flex flex-wrap gap-1.5 text-[15px] leading-[1.3]">
          <b className="font-bold text-fg-1">Namera</b>
          <span className="text-fg-3">@namera_ai</span>
          <span className="text-fg-3">{time}</span>
        </p>
        <p className="m-0 mt-0.5 mb-3 text-[15px] leading-[1.45] text-pretty text-fg-1">{text}</p>
        <div className="overflow-hidden rounded-2xl shadow-[0_0_0_0.75px_var(--line-2)]">{children}</div>
        <div aria-hidden className="flex max-w-[420px] justify-between px-1 pt-3 pb-0.5 text-fg-3">
          {ACTIONS.map(([name, d]) => (
            <svg
              key={name}
              viewBox="0 0 24 24"
              width={17}
              height={17}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.6}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={d} />
            </svg>
          ))}
        </div>
      </div>
    </article>
  )
}
