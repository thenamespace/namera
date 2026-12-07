import type { ReactNode } from "react"

/**
 * Numbered steps in MDX: each `###` inside becomes a step with a number in the margin and a line down to the next.
 *
 * ```mdx
 * <Steps>
 * ### Install the SDK
 * …
 * ### Create a client
 * …
 * </Steps>
 * ```
 */
export function Steps({ children }: { readonly children: ReactNode }) {
  return (
    <div className="my-8 ml-3.5 border-l border-line-2 pl-8 [counter-reset:step] [&_h3]:relative [&_h3]:mt-10 [&_h3]:[counter-increment:step] first:[&_h3]:mt-0 [&_h3]:before:absolute [&_h3]:before:-left-[calc(2rem+14.5px)] [&_h3]:before:top-[-1px] [&_h3]:before:grid [&_h3]:before:size-7 [&_h3]:before:place-items-center [&_h3]:before:rounded-full [&_h3]:before:bg-ink-3 [&_h3]:before:font-mono [&_h3]:before:text-[12px] [&_h3]:before:text-fg-2 [&_h3]:before:shadow-[inset_0_0_0_1px_var(--line-2)] [&_h3]:before:content-[counter(step)]">
      {children}
    </div>
  )
}
