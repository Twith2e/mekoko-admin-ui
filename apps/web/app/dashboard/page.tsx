"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import {
  LucideArrowRight,
  LucideBanknote,
  LucidePackageOpen,
  LucideReceipt,
  LucideShoppingBag,
  LucideSparkles,
} from "lucide-react"
import { Tabs, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
import { Button } from "@workspace/ui/components/button"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { cn } from "@workspace/ui/lib/utils"
import { useSalesReport } from "@/lib/hooks/useAccount"
import { formatDate, formatKobo, lagosToday, shiftDate } from "@/lib/format"
import { DELIVERY_FLOW, DELIVERY_STATUS, TONE_CLASSES } from "@/lib/status"
import {
  Card,
  CardHeader,
  EmptyState,
  ErrorState,
  PageHeader,
  StatCard,
  Swatch,
} from "@/components/ui-kit"
import { RevenueChart, RevenueTable } from "@/components/revenue-chart"

const PERIODS = [
  { value: "7", label: "7 days" },
  { value: "30", label: "30 days" },
  { value: "90", label: "90 days" },
  { value: "365", label: "12 months" },
]

const LOW_STOCK_THRESHOLD = 3

export default function DashboardPage() {
  const [period, setPeriod] = useState("30")
  const [view, setView] = useState<"chart" | "table">("chart")

  const range = useMemo(() => {
    const to = lagosToday()
    return { from: shiftDate(to, -(Number(period) - 1)), to }
  }, [period])

  const { data: report, isLoading, error, refetch } = useSalesReport({
    ...range,
    low_stock_threshold: LOW_STOCK_THRESHOLD,
    top_products: 5,
  })

  const totals = report?.totals
  const needsAction =
    (report?.fulfilment?.stitching ?? 0) +
    (report?.fulfilment?.yarn_ready ?? 0) +
    (report?.fulfilment?.tangled ?? 0)

  return (
    <>
      <PageHeader
        eyebrow="Overview"
        title="How the shop is doing"
        description={
          report
            ? `${formatDate(report.from)} – ${formatDate(report.to)}, Nigerian time`
            : "Sales, orders and stock at a glance"
        }
        actions={
          <Tabs value={period} onValueChange={(v) => setPeriod(String(v))}>
            <TabsList>
              {PERIODS.map((p) => (
                <TabsTrigger key={p.value} value={p.value} className="px-3">
                  {p.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        }
      />

      {error ? (
        <ErrorState error={error} onRetry={() => refetch()} />
      ) : (
        <div className="grid gap-6">
          {/* KPI row */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              emphasis
              label="Revenue"
              icon={LucideBanknote}
              loading={isLoading}
              value={totals ? formatKobo(totals.revenue) : "—"}
              hint={
                totals
                  ? `${formatKobo(totals.delivery_fees)} delivery · ${formatKobo(totals.discounts)} discounts`
                  : undefined
              }
            />
            <StatCard
              label="Paid orders"
              icon={LucideReceipt}
              loading={isLoading}
              value={totals?.paid_orders ?? "—"}
              hint="Successful payments this period"
            />
            <StatCard
              label="Average order"
              icon={LucideShoppingBag}
              loading={isLoading}
              value={totals ? formatKobo(totals.average_order_value) : "—"}
              hint="Revenue ÷ paid orders"
            />
            <StatCard
              label="Pieces sold"
              icon={LucideSparkles}
              loading={isLoading}
              value={totals?.units_sold ?? "—"}
              hint="Units across all products"
            />
          </div>

          {/* Revenue + fulfilment */}
          <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
            <Card className="min-w-0 pb-5">
              <CardHeader
                title="Daily revenue"
                description="Paid orders only, in naira"
                action={
                  <div className="flex rounded-lg bg-muted p-0.5 text-xs">
                    {(["chart", "table"] as const).map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setView(v)}
                        className={cn(
                          "rounded-md px-2.5 py-1 font-medium capitalize transition-colors",
                          view === v
                            ? "bg-card text-foreground shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                }
              />
              <div className="mt-4 px-5 md:px-6">
                {isLoading || !report ? (
                  <Skeleton className="h-[220px] w-full" />
                ) : view === "chart" ? (
                  <RevenueChart daily={report.daily} />
                ) : (
                  <RevenueTable daily={report.daily} />
                )}
              </div>
            </Card>

            <Card className="pb-5">
              <CardHeader
                title="Work in progress"
                description={
                  isLoading
                    ? "Paid orders by stage"
                    : `${needsAction} paid order${needsAction === 1 ? "" : "s"} need you`
                }
              />
              <ol className="mt-4 grid gap-2 px-5 md:px-6">
                {[...DELIVERY_FLOW, "tangled" as const].map((status) => {
                  const meta = DELIVERY_STATUS[status]
                  const count = report?.fulfilment?.[status] ?? 0
                  return (
                    <li key={status}>
                      <Link
                        href={`/dashboard/orders?delivery_status=${status}`}
                        className="group flex items-center gap-3 rounded-xl border border-transparent p-2 transition-colors hover:border-border hover:bg-accent/40"
                      >
                        <span
                          className={cn(
                            "flex size-9 shrink-0 items-center justify-center rounded-lg",
                            TONE_CLASSES[meta.tone]
                          )}
                        >
                          <meta.icon className="size-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium">{meta.label}</span>
                          <span className="block text-xs text-muted-foreground">
                            {meta.description}
                          </span>
                        </span>
                        {isLoading ? (
                          <Skeleton className="h-6 w-8" />
                        ) : (
                          <span className="font-heading text-xl font-semibold tabular-nums">
                            {count}
                          </span>
                        )}
                      </Link>
                    </li>
                  )
                })}
              </ol>
            </Card>
          </div>

          {/* Top products + low stock */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="pb-3">
              <CardHeader
                title="Bestsellers"
                description="By revenue this period"
                action={
                  <Button
                    variant="ghost"
                    size="sm"
                    render={<Link href="/dashboard/products" />}
                  >
                    All products <LucideArrowRight />
                  </Button>
                }
              />
              <div className="mt-3 px-2 md:px-3">
                {isLoading ? (
                  <ListSkeleton />
                ) : report?.top_products?.length ? (
                  <ol>
                    {report.top_products.map((p, i) => {
                      const best = report.top_products[0]?.revenue || 1
                      return (
                        <li key={p.product_id}>
                          <Link
                            href={`/dashboard/products/${p.product_id}`}
                            className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-accent/40"
                          >
                            <span className="w-5 font-heading text-lg font-semibold text-muted-foreground tabular-nums">
                              {i + 1}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium">
                                {p.name}
                              </span>
                              <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-muted">
                                <span
                                  className="block h-full rounded-full bg-chart-1"
                                  style={{ width: `${(p.revenue / best) * 100}%` }}
                                />
                              </span>
                            </span>
                            <span className="text-right">
                              <span className="block text-sm font-semibold tabular-nums">
                                {formatKobo(p.revenue)}
                              </span>
                              <span className="block text-xs text-muted-foreground tabular-nums">
                                {p.units_sold} sold
                              </span>
                            </span>
                          </Link>
                        </li>
                      )
                    })}
                  </ol>
                ) : (
                  <EmptyState
                    className="mx-3 mb-3 py-10"
                    icon={LucideShoppingBag}
                    title="No sales yet"
                    description="Bestsellers show up here once orders are paid."
                  />
                )}
              </div>
            </Card>

            <Card className="pb-3">
              <CardHeader
                title="Running low"
                description={`Variants with ${LOW_STOCK_THRESHOLD} or fewer left`}
              />
              <div className="mt-3 px-2 md:px-3">
                {isLoading ? (
                  <ListSkeleton />
                ) : report?.low_stock?.length ? (
                  <ul className="max-h-[340px] overflow-y-auto">
                    {report.low_stock.map((v) => (
                      <li key={v.variant_id}>
                        <Link
                          href={`/dashboard/products/${v.product_id}`}
                          className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-accent/40"
                        >
                          <Swatch color={v.color} className="size-5" />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium">
                              {v.product_name}
                            </span>
                            <span className="block text-xs text-muted-foreground">
                              {v.color}
                              {v.size ? ` · ${v.size}` : ""}
                            </span>
                          </span>
                          <span
                            className={cn(
                              "rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums",
                              v.stock_quantity === 0
                                ? TONE_CLASSES.danger
                                : TONE_CLASSES.warning
                            )}
                          >
                            {v.stock_quantity === 0 ? "Sold out" : `${v.stock_quantity} left`}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <EmptyState
                    className="mx-3 mb-3 py-10"
                    icon={LucidePackageOpen}
                    title="Shelves are full"
                    description="No variant is running low right now."
                  />
                )}
              </div>
            </Card>
          </div>
        </div>
      )}
    </>
  )
}

function ListSkeleton() {
  return (
    <div className="grid gap-3 px-3 pb-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-11 w-full" />
      ))}
    </div>
  )
}
