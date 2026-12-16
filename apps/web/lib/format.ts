const naira = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
})

const nairaCompact = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  notation: "compact",
  maximumFractionDigits: 1,
})

/** Product prices come from the API in naira. */
export function formatNaira(amount: number) {
  return naira.format(amount)
}

/** Order and report amounts come from the API in kobo. */
export function formatKobo(amount: number) {
  return naira.format(amount / 100)
}

export function formatKoboCompact(amount: number) {
  return nairaCompact.format(amount / 100)
}

export function discountedPrice(base: number, discountPercentage: number) {
  return Math.round(base * (1 - discountPercentage / 100))
}

export function formatDate(value?: string, withTime = false) {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "numeric", minute: "2-digit" } : {}),
    timeZone: "Africa/Lagos",
  })
}

export function formatShortDay(isoDate: string) {
  // isoDate is YYYY-MM-DD; parse as UTC noon so the label never shifts a day
  return new Date(`${isoDate}T12:00:00Z`).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  })
}

/** Today's date in Nigerian time, as YYYY-MM-DD (the format reports and filters expect). */
export function lagosToday() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date())
}

export function shiftDate(isoDate: string, days: number) {
  const date = new Date(`${isoDate}T12:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

export function totalStock(variants: { stock_quantity: number }[]) {
  return variants.reduce((sum, v) => sum + v.stock_quantity, 0)
}

export function initials(name?: string) {
  if (!name) return "M"
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
}

/** Swatch colours for the yarn colours the shop uses most; unknown names fall back to a neutral. */
const SWATCHES: Record<string, string> = {
  black: "#1f1b18",
  white: "#fbfaf7",
  cream: "#f3e7d3",
  ivory: "#f6f0e1",
  nude: "#d9b49b",
  beige: "#d8c3a5",
  brown: "#7a4e36",
  chocolate: "#4e2f22",
  tan: "#c19a6b",
  wine: "#6d1f2f",
  burgundy: "#7a1f33",
  maroon: "#6b1d24",
  red: "#c0392b",
  pink: "#eaa6b5",
  blush: "#efc3c0",
  lilac: "#c6b0dc",
  purple: "#7e5aa2",
  blue: "#4f6fa8",
  navy: "#24324f",
  sky: "#9cc3e0",
  green: "#4f7a55",
  sage: "#a3b59a",
  olive: "#76733a",
  mustard: "#d2a033",
  yellow: "#ecc94b",
  orange: "#df7b3f",
  terracotta: "#c26a4a",
  grey: "#9a9591",
  gray: "#9a9591",
}

export function swatchFor(color: string) {
  const key = color.trim().toLowerCase()
  if (SWATCHES[key]) return SWATCHES[key]
  const match = Object.keys(SWATCHES).find((name) => key.includes(name))
  return match ? SWATCHES[match] : "#cbbdb4"
}

export const COMMON_COLORS = [
  "Black",
  "White",
  "Cream",
  "Nude",
  "Brown",
  "Wine",
  "Pink",
  "Lilac",
  "Sage",
  "Mustard",
  "Navy",
]
