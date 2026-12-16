"use client"

import { useCallback, useMemo, useState } from "react"
import { formatKobo, formatKoboCompact, formatShortDay } from "@/lib/format"
import type { SalesReport } from "@/lib/types"

const HEIGHT = 220
const PAD_TOP = 12
const PAD_BOTTOM = 28
const PAD_LEFT = 56

/** Daily revenue as thin bars, one series, with a per-bar hover tooltip. */
export function RevenueChart({ daily }: { daily: SalesReport["daily"] }) {
  const [hover, setHover] = useState<number | null>(null)
  const [width, setWidth] = useState(720)
  const measure = useCallback((el: HTMLDivElement | null) => {
    if (!el) return
    const ro = new ResizeObserver(([entry]) => entry && setWidth(entry.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const { max, ticks } = useMemo(() => {
    const peak = Math.max(0, ...daily.map((d) => d.revenue))
    const niceMax = niceCeil(peak || 100_000)
    return { max: niceMax, ticks: [0, niceMax / 2, niceMax] }
  }, [daily])

  const plotW = Math.max(0, width - PAD_LEFT)
  const plotH = HEIGHT - PAD_TOP - PAD_BOTTOM
  const slot = daily.length ? plotW / daily.length : 0
  const barW = Math.max(2, Math.min(22, slot - 2))
  const labelEvery = Math.ceil(daily.length / Math.max(1, Math.floor(plotW / 64)))

  const active = hover !== null ? daily[hover] : null

  return (
    <div
      className="relative"
      ref={measure}
    >
      <svg
        width={width}
        height={HEIGHT}
        role="img"
        aria-label="Daily revenue"
        className="block overflow-visible"
        onMouseLeave={() => setHover(null)}
      >
        {ticks.map((t) => {
          const y = PAD_TOP + plotH - (t / max) * plotH
          return (
            <g key={t}>
              <line
                x1={PAD_LEFT}
                x2={width}
                y1={y}
                y2={y}
                className="stroke-border"
                strokeDasharray={t === 0 ? undefined : "3 4"}
              />
              <text
                x={PAD_LEFT - 10}
                y={y}
                dy="0.32em"
                textAnchor="end"
                className="fill-muted-foreground text-[11px] tabular-nums"
              >
                {formatKoboCompact(t)}
              </text>
            </g>
          )
        })}

        {daily.map((d, i) => {
          const h = (d.revenue / max) * plotH
          const x = PAD_LEFT + i * slot + (slot - barW) / 2
          const y = PAD_TOP + plotH - h
          const r = Math.min(4, barW / 2, h)
          return (
            <g key={d.date}>
              {/* hit target: full column, larger than the bar */}
              <rect
                x={PAD_LEFT + i * slot}
                y={PAD_TOP}
                width={slot}
                height={plotH}
                fill="transparent"
                onMouseEnter={() => setHover(i)}
              />
              {h > 0 && (
                <path
                  d={roundedTop(x, y, barW, h, r)}
                  className={
                    hover === null || hover === i
                      ? "fill-chart-1 transition-opacity"
                      : "fill-chart-1 opacity-35 transition-opacity"
                  }
                  pointerEvents="none"
                />
              )}
              {i % labelEvery === 0 && (
                <text
                  x={PAD_LEFT + i * slot + slot / 2}
                  y={HEIGHT - 8}
                  textAnchor="middle"
                  className="fill-muted-foreground text-[11px]"
                >
                  {formatShortDay(d.date)}
                </text>
              )}
            </g>
          )
        })}
      </svg>

      {active && hover !== null && (
        <div
          className="pointer-events-none absolute top-0 z-10 min-w-36 -translate-x-1/2 rounded-lg border bg-popover px-3 py-2 text-xs shadow-lg"
          style={{
            left: Math.min(Math.max(PAD_LEFT + hover * slot + slot / 2, 80), width - 80),
          }}
        >
          <p className="font-medium text-foreground">{formatShortDay(active.date)}</p>
          <p className="mt-1 flex justify-between gap-4 text-muted-foreground">
            Revenue
            <span className="font-medium text-foreground tabular-nums">
              {formatKobo(active.revenue)}
            </span>
          </p>
          <p className="flex justify-between gap-4 text-muted-foreground">
            Paid orders
            <span className="font-medium text-foreground tabular-nums">{active.orders}</span>
          </p>
        </div>
      )}
    </div>
  )
}

export function RevenueTable({ daily }: { daily: SalesReport["daily"] }) {
  return (
    <div className="max-h-[220px] overflow-y-auto">
      <table className="w-full text-sm">
        <thead className="sticky top-0 bg-card">
          <tr className="border-b text-left text-[0.7rem] tracking-[0.1em] text-muted-foreground uppercase">
            <th className="py-2 font-semibold">Day</th>
            <th className="py-2 text-right font-semibold">Paid orders</th>
            <th className="py-2 text-right font-semibold">Revenue</th>
          </tr>
        </thead>
        <tbody>
          {[...daily].reverse().map((d) => (
            <tr key={d.date} className="border-b last:border-0">
              <td className="py-2">{formatShortDay(d.date)}</td>
              <td className="py-2 text-right tabular-nums">{d.orders}</td>
              <td className="py-2 text-right tabular-nums">{formatKobo(d.revenue)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function roundedTop(x: number, y: number, w: number, h: number, r: number) {
  return `M${x},${y + h} V${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h} Z`
}

/** Rounds up to 1, 2 or 5 × a power of ten so gridlines land on tidy values. */
function niceCeil(value: number) {
  const exp = Math.pow(10, Math.floor(Math.log10(value)))
  const f = value / exp
  const nice = f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10
  return nice * exp
}
