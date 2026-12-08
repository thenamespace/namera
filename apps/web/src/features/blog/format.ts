const day = new Intl.DateTimeFormat("en", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" })
const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto", style: "short" })

/** "Dec 7, 2026". */
export const formatDate = (iso: string): string => day.format(new Date(iso))

const longDay = new Intl.DateTimeFormat("en", { year: "numeric", month: "long", timeZone: "UTC" })
const ordinal = new Intl.PluralRules("en", { type: "ordinal" })
const SUFFIX = { one: "st", two: "nd", few: "rd", other: "th", zero: "th", many: "th" } as const

/** "December 8th, 2026". */
export function formatLongDate(iso: string): string {
  const date = new Date(iso)
  const day = date.getUTCDate()
  const [month, year] = longDay.format(date).split(" ")
  return `${month} ${day}${SUFFIX[ordinal.select(day)]}, ${year}`
}

/** "2d ago", "3w ago", "Mar 4, 2026" beyond a year. */
export function timeAgo(iso: string, now = Date.now()): string {
  const days = Math.round((now - new Date(iso).getTime()) / 86_400_000)
  if (days < 1) return "today"
  if (days < 7) return relative.format(-days, "day")
  if (days < 30) return relative.format(-Math.round(days / 7), "week")
  if (days < 365) return relative.format(-Math.round(days / 30), "month")
  return formatDate(iso)
}
