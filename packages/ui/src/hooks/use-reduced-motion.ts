import { useSyncExternalStore } from "react"

const query = "(prefers-reduced-motion: reduce)"

// Absent on the server and in some test environments; motion stays on there.
const media = () =>
  typeof window === "undefined" || typeof window.matchMedia !== "function" ? undefined : window.matchMedia(query)

const subscribe = (onChange: () => void) => {
  const list = media()
  list?.addEventListener("change", onChange)
  return () => list?.removeEventListener("change", onChange)
}

/** Whether the reader asked for reduced motion. Updates live when the setting changes; false on the server. */
export const useReducedMotion = (): boolean =>
  useSyncExternalStore(subscribe, () => media()?.matches ?? false, () => false)
