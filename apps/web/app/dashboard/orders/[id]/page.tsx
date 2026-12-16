"use client"

import { useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { toast } from "sonner"
import {
  LucideBan,
  LucideCheck,
  LucideCopy,
  LucideLoader2,
  LucideMail,
  LucideMapPin,
  LucidePhone,
  LucideRotateCcw,
  LucideTriangleAlert,
} from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { Textarea } from "@workspace/ui/components/textarea"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { cn } from "@workspace/ui/lib/utils"
import {
  useCancelOrder,
  useGetOrder,
  useRetryRefund,
  useUpdateDeliveryStatus,
} from "@/lib/hooks/useOrders"
import { errorMessage } from "@/lib/api"
import { formatDate, formatKobo } from "@/lib/format"
import {
  DELIVERY_FLOW,
  DELIVERY_STATUS,
  PAYMENT_STATUS,
  TONE_CLASSES,
  genericStatus,
} from "@/lib/status"
import type { DeliveryStatus, OrderDetail } from "@/lib/types"
import {
  Card,
  CardHeader,
  ErrorState,
  PageHeader,
  StatusBadge,
  Swatch,
  Thumb,
} from "@/components/ui-kit"

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data: order, isLoading, error, refetch } = useGetOrder(id)


  if (error) {
    return (
      <>
        <PageHeader title="Order" />
        <ErrorState error={error} onRetry={() => refetch()} />
      </>
    )
  }

  if (isLoading || !order) {
    return (
      <>
        <PageHeader title={<Skeleton className="h-10 w-64" />} />
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <Skeleton className="h-96 rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      </>
    )
  }

  const shortId = order.order_id.slice(0, 8).toUpperCase()
  const cancellable = ["stitching", "yarn_ready", "tangled"].includes(order.delivery_status)

  return (
    <>
      <PageHeader
       
        eyebrow={`Placed ${formatDate(order.ordered_at, true)}`}
        title={
          <span className="flex flex-wrap items-center gap-3">
            Order #{shortId}
            <button
              type="button"
              aria-label="Copy full order id"
              onClick={() => {
                navigator.clipboard.writeText(order.order_id)
                toast.success("Order id copied")
              }}
              className="rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <LucideCopy className="size-4" />
            </button>
          </span>
        }
        description={
          <span className="mt-1 flex flex-wrap gap-2">
            <StatusBadge meta={PAYMENT_STATUS[order.payment_status]} />
            <StatusBadge meta={DELIVERY_STATUS[order.delivery_status]} />
          </span>
        }
        actions={cancellable && <CancelOrderButton order={order} />}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="grid min-w-0 content-start gap-6">
          {order.delivery_status === "cancelled" ? (
            <Card className="border-tone-neutral/20 bg-tone-neutral-bg/60 p-5 md:p-6">
              <p className="font-heading text-lg font-semibold">Order cancelled</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {formatDate(order.cancelled_at, true)}
                {order.cancel_reason ? ` — “${order.cancel_reason}”` : ""}
              </p>
            </Card>
          ) : (
            <ProgressCard order={order} />
          )}

          <ItemsCard order={order} />
          <PaymentsCard order={order} />
        </div>

        <div className="grid content-start gap-6">
          <Card className="p-5 md:p-6">
            <h2 className="text-lg font-semibold">Customer</h2>
            <p className="mt-3 font-medium">{order.customer_name || "Guest"}</p>
            <ul className="mt-3 grid gap-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <LucideMail className="size-4 shrink-0" />
                <a href={`mailto:${order.customer_email}`} className="truncate hover:text-primary">
                  {order.customer_email}
                </a>
              </li>
              {order.phone && (
                <li className="flex items-center gap-2">
                  <LucidePhone className="size-4 shrink-0" />
                  <a href={`tel:${order.phone}`} className="hover:text-primary">
                    {order.phone}
                  </a>
                </li>
              )}
            </ul>
          </Card>

          <Card className="p-5 md:p-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <LucideMapPin className="size-4 text-primary" /> Ship to
            </h2>
            <address className="mt-3 text-sm leading-relaxed not-italic">
              <span className="font-medium">{order.recipient_name}</span>
              <br />
              {order.first_address}
              {order.second_address && (
                <>
                  <br />
                  {order.second_address}
                </>
              )}
              <br />
              {[order.city, order.state, order.postal_code].filter(Boolean).join(", ")}
              <br />
              {order.country}
            </address>
            {order.delivered_at && (
              <p className="mt-3 text-xs text-muted-foreground">
                Delivered {formatDate(order.delivered_at, true)}
              </p>
            )}
          </Card>
        </div>
      </div>
    </>
  )
}

function ProgressCard({ order }: { order: OrderDetail }) {
  const update = useUpdateDeliveryStatus(order.order_id)
  const [pending, setPending] = useState<DeliveryStatus | null>(null)
  const isTangled = order.delivery_status === "tangled"
  const currentIndex = (DELIVERY_FLOW as DeliveryStatus[]).indexOf(order.delivery_status)
  const next = currentIndex >= 0 ? DELIVERY_FLOW[currentIndex + 1] : undefined
  const unpaid = order.payment_status !== "success"

  const setStatus = (status: Exclude<DeliveryStatus, "cancelled">) => {
    setPending(status)
    update.mutate(status, {
      onSuccess: () => toast.success(`Marked as ${DELIVERY_STATUS[status].label.toLowerCase()}`),
      onError: (err) => toast.error(errorMessage(err)),
      onSettled: () => setPending(null),
    })
  }

  return (
    <Card className="p-5 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Progress</h2>
          <p className="text-sm text-muted-foreground">
            {isTangled
              ? "This order is flagged. Sort it out, then move it back on track."
              : unpaid
                ? "Waiting for payment before work starts."
                : DELIVERY_STATUS[order.delivery_status].description}
          </p>
        </div>
        <div className="flex gap-2">
          {!isTangled && order.delivery_status !== "delivered" && (
            <Button
              variant="ghost"
              size="sm"
              className="text-tone-danger hover:bg-tone-danger-bg hover:text-tone-danger"
              disabled={update.isPending}
              onClick={() => setStatus("tangled")}
            >
              <LucideTriangleAlert /> Flag as tangled
            </Button>
          )}
          {next && !isTangled && (
            <Button size="sm" disabled={update.isPending} onClick={() => setStatus(next)}>
              {pending === next ? <LucideLoader2 className="animate-spin" /> : <LucideCheck />}
              Mark {DELIVERY_STATUS[next].label.toLowerCase()}
            </Button>
          )}
        </div>
      </div>

      <ol className="mt-6 grid grid-cols-4 gap-2">
        {DELIVERY_FLOW.map((status, i) => {
          const meta = DELIVERY_STATUS[status]
          const done = currentIndex >= 0 && i <= currentIndex
          const current = i === currentIndex
          return (
            <li key={status} className="min-w-0">
              <button
                type="button"
                disabled={update.isPending || current}
                onClick={() => setStatus(status)}
                title={current ? "Current stage" : `Set to ${meta.label}`}
                className="group w-full text-left disabled:cursor-default"
              >
                <span
                  className={cn(
                    "block h-1.5 rounded-full transition-colors",
                    done ? "bg-primary" : "bg-muted group-hover:bg-accent"
                  )}
                />
                <span className="mt-3 flex items-center gap-2">
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-full",
                      done
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {pending === status ? (
                      <LucideLoader2 className="size-3.5 animate-spin" />
                    ) : (
                      <meta.icon className="size-3.5" />
                    )}
                  </span>
                  <span
                    className={cn(
                      "hidden truncate text-sm sm:block",
                      current ? "font-semibold" : "text-muted-foreground"
                    )}
                  >
                    {meta.label}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ol>
      {isTangled && (
        <p className="mt-4 rounded-lg bg-tone-danger-bg px-3 py-2 text-sm text-tone-danger">
          Tangled — pick the stage the order should return to.
        </p>
      )}
    </Card>
  )
}

function ItemsCard({ order }: { order: OrderDetail }) {
  return (
    <Card className="pb-2">
      <CardHeader
        title="Items"
        description={`${order.item_count} piece${order.item_count === 1 ? "" : "s"}`}
      />
      <ul className="mt-3 divide-y px-5 md:px-6">
        {order.items.map((item) => (
          <li key={item.item_id} className="flex items-center gap-4 py-3">
            <Thumb src={item.image_url} alt={item.product_name} className="size-14" />
            <div className="min-w-0 flex-1">
              <Link
                href={`/dashboard/products/${item.product_id}`}
                className="block truncate font-medium hover:text-primary"
              >
                {item.product_name}
              </Link>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Swatch color={item.color} /> {item.color}
                {item.size && ` · ${item.size}`}
              </p>
            </div>
            <p className="text-sm text-muted-foreground tabular-nums">
              {item.quantity} × {formatKobo(item.unit_price)}
            </p>
            <p className="w-24 text-right font-semibold tabular-nums">
              {formatKobo(item.total_price)}
            </p>
          </li>
        ))}
      </ul>
      <dl className="mx-5 mt-2 mb-4 grid gap-1.5 rounded-xl bg-muted/60 p-4 text-sm md:mx-6">
        <Row label="Subtotal" value={formatKobo(order.subtotal)} />
        {order.discount_amount > 0 && (
          <Row label="Discount" value={`− ${formatKobo(order.discount_amount)}`} />
        )}
        <Row label="Delivery" value={formatKobo(order.delivery_fee)} />
        <div className="mt-1 border-t pt-2">
          <Row label="Total" value={formatKobo(order.total_amount)} strong />
        </div>
      </dl>
    </Card>
  )
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex justify-between">
      <dt className={strong ? "font-semibold" : "text-muted-foreground"}>{label}</dt>
      <dd className={cn("tabular-nums", strong && "font-heading text-lg font-semibold")}>
        {value}
      </dd>
    </div>
  )
}

function PaymentsCard({ order }: { order: OrderDetail }) {
  const retry = useRetryRefund(order.order_id)
  const failedRefunds = order.refunds?.filter((r) => r.status === "failed") ?? []

  if (!order.payments?.length && !order.refunds?.length) return null

  return (
    <Card className="pb-4">
      <CardHeader
        title="Payments & refunds"
        description="Processed through Paystack"
        action={
          failedRefunds.length > 0 && (
            <Button
              size="sm"
              variant="outline"
              disabled={retry.isPending}
              onClick={() =>
                retry.mutate(undefined, {
                  onSuccess: () => toast.success("Refund retried"),
                  onError: (err) => toast.error(errorMessage(err)),
                })
              }
            >
              {retry.isPending ? <LucideLoader2 className="animate-spin" /> : <LucideRotateCcw />}
              Retry failed refund{failedRefunds.length > 1 ? "s" : ""}
            </Button>
          )
        }
      />
      <ul className="mt-3 divide-y px-5 md:px-6">
        {order.payments?.map((p) => (
          <li key={p.reference} className="flex items-center gap-3 py-3 text-sm">
            <span className={cn("rounded-md px-2 py-0.5 text-xs font-medium", TONE_CLASSES.info)}>
              Payment
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-mono text-xs">{p.reference}</span>
              <span className="block text-xs text-muted-foreground">
                {formatDate(p.paid_at || p.created_at, true)}
              </span>
            </span>
            <StatusBadge meta={genericStatus(p.status)} />
            <span className="w-24 text-right font-medium tabular-nums">{formatKobo(p.amount)}</span>
          </li>
        ))}
        {order.refunds?.map((r) => (
          <li key={r.refund_id} className="py-3 text-sm">
            <div className="flex items-center gap-3">
              <span
                className={cn("rounded-md px-2 py-0.5 text-xs font-medium", TONE_CLASSES.violet)}
              >
                Refund
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs">{r.reason || "Refund"}</span>
                <span className="block text-xs text-muted-foreground">
                  {formatDate(r.processed_at || r.created_at, true)}
                </span>
              </span>
              <StatusBadge meta={genericStatus(r.status)} />
              <span className="w-24 text-right font-medium tabular-nums">
                − {formatKobo(r.amount)}
              </span>
            </div>
            {r.last_error && (
              <p className="mt-2 rounded-md bg-tone-danger-bg px-2.5 py-1.5 text-xs text-tone-danger">
                {r.last_error}
              </p>
            )}
          </li>
        ))}
      </ul>
    </Card>
  )
}

function CancelOrderButton({ order }: { order: OrderDetail }) {
  const cancel = useCancelOrder(order.order_id)
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState("")
  const valid = reason.trim().length >= 3

  return (
    <>
      <Button variant="destructive" onClick={() => setOpen(true)}>
        <LucideBan /> Cancel & refund
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">Cancel this order?</DialogTitle>
            <DialogDescription>
              Stock goes back on the shelf and {formatKobo(order.total_amount)} is refunded to
              the customer through Paystack. This can&apos;t be undone.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Reason (the customer may see this), e.g. Out of wine-coloured yarn"
            maxLength={500}
            className="min-h-24"
            aria-label="Cancellation reason"
          />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Keep order</DialogClose>
            <Button
              variant="destructive"
              disabled={!valid || cancel.isPending}
              onClick={() =>
                cancel.mutate(reason.trim(), {
                  onSuccess: () => {
                    toast.success("Order cancelled and refund started")
                    setOpen(false)
                  },
                  onError: (err) => toast.error(errorMessage(err)),
                })
              }
            >
              {cancel.isPending && <LucideLoader2 className="animate-spin" />}
              Cancel order
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
