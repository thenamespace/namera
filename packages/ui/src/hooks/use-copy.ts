import { useCallback, useEffect, useRef, useState } from "react"
import { useCopyToClipboard } from "usehooks-ts"

export interface UseCopy {
  /** True for `resetMs` after a successful copy, for a "Copied" confirmation. */
  readonly copied: boolean
  /** Copies `text`; resolves to whether the clipboard accepted it. */
  readonly copy: (text: string) => Promise<boolean>
}

/** Clipboard copy with a timed copied state. A second copy restarts the timer. */
export function useCopy(resetMs = 1400): UseCopy {
  const [, copyToClipboard] = useCopyToClipboard()
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = useCallback(async (text: string) => {
    const ok = await copyToClipboard(text)
    clearTimeout(timer.current)
    setCopied(ok)
    if (ok) timer.current = setTimeout(() => setCopied(false), resetMs)
    return ok
  }, [copyToClipboard, resetMs])

  return { copied, copy }
}
