"use client"

import { Suspense, useEffect, useMemo, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import type { ColumnDef } from "@tanstack/react-table"
import { LucideClipboardList, LucideSearch, LucideX } from "lucide-react"
import { Input } from "@workspace/ui/components/input"
import { Button } from "@workspace/ui/components/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { cn } from "@workspace/ui/lib/utils"
import { useGetOrders } from "@/lib/hooks/useOrders"
import { formatDate, formatKobo } from "@/lib/format"
import { DELIVERY_STATUS, PAYMENT_STATUS } from "@/lib/status"
import type { DeliveryStatus, OrderSummary, PaymentStatus } from "@/lib/types"
import { Card, EmptyState, ErrorState, PageHeader, StatusBadge } from "@/components/ui-kit"
import { DataTable, Pagination } from "@/components/table"

const LIMIT = 20

const DELIVERY_TABS: Array<{ value: DeliveryStatus | ""; label: string }> = [
  { value: "", label: "All" },
  { value: "stitching", label: "Stitching" },
  { value: "yarn_ready", label: "Ready to ship" },
  { value: "in_transit", label: "In transit" },
  { value: "delivered", label: "Delivered" },
  { value: "tangled", label: "Tangled" },
  { value: "cancelled", label: "Cancelled" },
]

const PAYMENT_ITEMS = [
  { value: "all", label: "Any payment" },
  { value: "success", label: "Paid" },
  { value: "pending", label: "Awaiting payment" },
  { value: "failed", label: "Payment failed" },
]

const columns: ColumnDef<OrderSummary>[] = [
  {
    id: "order",
    header: "Order",
    cell: ({ row }) => (
      <div>
        <p className="font-mono text-[0.8rem] font-medium">
          #{row.original.order_id.slice(0, 8).toUpperCase()}
        </p>
        <p className="text-xs text-muted-foreground">
          {formatDate(row.original.ordered_at, true)}
        </p>
      </div>
    ),
  },
  {
    id: "customer",
    header: "Customer",
    cell: ({ row }) => (
      <div className="max-w-56">
        <p className="truncate font-medium">
          {row.original.customer_name || row.original.recipient_name}
        </p>
        <p className="truncate text-xs text-muted-foreground">{row.original.customer_email}</p>
      </div>
    ),
  },
  {
    id: "ship_to",
    header: "Ship to",
    meta: { className: "hidden lg:table-cell" },
    cell: ({ row }) => (
      <span className="text-muted-foreground">
        {[row.original.city, row.original.state].filter(Boolean).join(", ") || "—"}
      </span>
    ),
  },
  {
    accessorKey: "item_count",
    header: "Items",
    meta: { className: "text-right hidden md:table-cell" },
    cell: ({ row }) => <span className="tabular-nums">{row.original.item_count}</span>,
  },
  {
    accessorKey: "total_amount",
    header: "Total",
    meta: { className: "text-right" },
    cell: ({ row }) => (
      <span className="font-semibold tabular-nums">{formatKobo(row.original.total_amount)}</span>
    ),
  },
  {
    id: "payment",
    header: "Payment",
    cell: ({ row }) => <StatusBadge meta={PAYMENT_STATUS[row.original.payment_status]} />,
  },
  {
    id: "delivery",
    header: "Progress",
    cell: ({ row }) => <StatusBadge meta={DELIVERY_STATUS[row.original.delivery_status]} />,
  },
]

export default function OrdersPage() {
  return (
    <Suspense>
      <OrdersView />
    </Suspense>
  )
}

function OrdersView() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const initialDelivery = (searchParams.get("delivery_status") ?? "") as DeliveryStatus | ""

  const [page, setPage] = useState(1)
  const [delivery, setDelivery] = useState<DeliveryStatus | "">(
    initialDelivery in DELIVERY_STATUS ? initialDelivery : ""
  )
  const [payment, setPayment] = useState<PaymentStatus | "">("")
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")
  const [searchInput, setSearchInput] = useState("")
  const [search, setSearch] = useState("")

  // Debounce the search box
  useEffect(() => {
    const id = setTimeout(() => {
      setSearch(searchInput.trim())
      setPage(1)
    }, 350)
    return () => clearTimeout(id)
  }, [searchInput])

  const filters = useMemo(
    () => ({
      page,
      limit: LIMIT,
      search,
      delivery_status: delivery,
      payment_status: payment,
      from,
      to,
    }),
    [page, search, delivery, payment, from, to]
  )

  const { data, isLoading, isFetching, error, refetch } = useGetOrders(filters)
  const hasFilters = Boolean(search || delivery || payment || from || to)

  const resetFilters = () => {
    setSearchInput("")
    setSearch("")
    setDelivery("")
    setPayment("")
    setFrom("")
    setTo("")
    setPage(1)
  }

  return (
    <>
      <PageHeader
        eyebrow="Orders"
        title="Orders"
        description="Follow each order from the first stitch to the customer's door."
      />

      {/* Status tabs */}
      <div className="-mx-1 mb-4 flex gap-1 overflow-x-auto px-1 pb-1">
        {DELIVERY_TABS.map((tab) => (
          <button
            key={tab.value || "all"}
            type="button"
            onClick={() => {
              setDelivery(tab.value)
              setPage(1)
            }}
            className={cn(
              "h-9 shrink-0 rounded-full px-4 text-sm font-medium transition-colors",
              delivery === tab.value
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <Card className="overflow-hidden">
        {/* Filters */}
        <div className="flex flex-col gap-3 border-b p-4 md:flex-row md:items-center md:px-6">
          <div className="relative flex-1">
            <LucideSearch className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by order id, email, name or phone"
              className="h-9 bg-background pl-9"
              aria-label="Search orders"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Select
              items={PAYMENT_ITEMS}
              value={payment || "all"}
              onValueChange={(v) => {
                setPayment(v === "all" ? "" : (v as PaymentStatus))
                setPage(1)
              }}
            >
              <SelectTrigger className="h-9 min-w-40 bg-background" aria-label="Payment status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PAYMENT_ITEMS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex items-center gap-1.5 rounded-lg border bg-background px-2 text-sm">
              <input
                type="date"
                value={from}
                max={to || undefined}
                onChange={(e) => {
                  setFrom(e.target.value)
                  setPage(1)
                }}
                aria-label="From date"
                className="h-9 bg-transparent outline-none"
              />
              <span className="text-muted-foreground">→</span>
              <input
                type="date"
                value={to}
                min={from || undefined}
                onChange={(e) => {
                  setTo(e.target.value)
                  setPage(1)
                }}
                aria-label="To date"
                className="h-9 bg-transparent outline-none"
              />
            </div>
            {hasFilters && (
              <Button variant="ghost" size="sm" onClick={resetFilters}>
                <LucideX /> Clear
              </Button>
            )}
          </div>
        </div>

        {error ? (
          <div className="p-5">
            <ErrorState error={error} onRetry={() => refetch()} />
          </div>
        ) : (
          <>
            <DataTable
              columns={columns}
              data={data?.items ?? []}
              loading={isLoading || isFetching}
              onRowClick={(order) => router.push(`/dashboard/orders/${order.order_id}`)}
              empty={
                <EmptyState
                  icon={LucideClipboardList}
                  title={hasFilters ? "No orders match" : "No orders yet"}
                  description={
                    hasFilters
                      ? "Try a different status, date range or search."
                      : "When customers check out, their orders appear here."
                  }
                  action={
                    hasFilters && (
                      <Button variant="outline" size="sm" onClick={resetFilters}>
                        Clear filters
                      </Button>
                    )
                  }
                />
              }
            />
            {data && data.total > 0 && (
              <Pagination
                page={data.page}
                limit={data.limit}
                total={data.total}
                onPageChange={setPage}
                noun="orders"
              />
            )}
          </>
        )}
      </Card>
    </>
  )
}
