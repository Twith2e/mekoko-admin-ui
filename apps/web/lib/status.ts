import {
  LucideCheckCircle2,
  LucideCircleDashed,
  LucideCircleX,
  LucideClock,
  LucidePackageCheck,
  LucideScissors,
  LucideTriangleAlert,
  LucideTruck,
} from "lucide-react"
import type { DeliveryStatus, PaymentStatus } from "./types"

export type Tone = "success" | "warning" | "info" | "violet" | "danger" | "neutral"

export type StatusMeta = {
  label: string
  description: string
  tone: Tone
  icon: typeof LucideClock
}

export const DELIVERY_STATUS: Record<DeliveryStatus, StatusMeta> = {
  stitching: {
    label: "Stitching",
    description: "Being crocheted",
    tone: "warning",
    icon: LucideScissors,
  },
  yarn_ready: {
    label: "Ready to ship",
    description: "Finished and packed",
    tone: "info",
    icon: LucidePackageCheck,
  },
  in_transit: {
    label: "In transit",
    description: "With the courier",
    tone: "violet",
    icon: LucideTruck,
  },
  delivered: {
    label: "Delivered",
    description: "In the customer's hands",
    tone: "success",
    icon: LucideCheckCircle2,
  },
  tangled: {
    label: "Tangled",
    description: "Needs attention",
    tone: "danger",
    icon: LucideTriangleAlert,
  },
  cancelled: {
    label: "Cancelled",
    description: "Cancelled and refunded",
    tone: "neutral",
    icon: LucideCircleX,
  },
}

/** The happy path, in order. */
export const DELIVERY_FLOW: Array<Exclude<DeliveryStatus, "cancelled">> = [
  "stitching",
  "yarn_ready",
  "in_transit",
  "delivered",
]

export const PAYMENT_STATUS: Record<PaymentStatus, StatusMeta> = {
  success: {
    label: "Paid",
    description: "Payment confirmed",
    tone: "success",
    icon: LucideCheckCircle2,
  },
  pending: {
    label: "Awaiting payment",
    description: "Not paid yet",
    tone: "warning",
    icon: LucideClock,
  },
  failed: {
    label: "Payment failed",
    description: "Payment did not go through",
    tone: "danger",
    icon: LucideCircleX,
  },
}

export function genericStatus(status: string): StatusMeta {
  const s = status.toLowerCase()
  if (["success", "processed", "completed", "paid"].includes(s))
    return { label: capitalize(s), description: "", tone: "success", icon: LucideCheckCircle2 }
  if (["failed", "error", "reversed"].includes(s))
    return { label: capitalize(s), description: "", tone: "danger", icon: LucideCircleX }
  if (["pending", "processing", "queued"].includes(s))
    return { label: capitalize(s), description: "", tone: "warning", icon: LucideClock }
  return { label: capitalize(s), description: "", tone: "neutral", icon: LucideCircleDashed }
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, " ")
}

export const TONE_CLASSES: Record<Tone, string> = {
  success: "bg-tone-success-bg text-tone-success",
  warning: "bg-tone-warning-bg text-tone-warning",
  info: "bg-tone-info-bg text-tone-info",
  violet: "bg-tone-violet-bg text-tone-violet",
  danger: "bg-tone-danger-bg text-tone-danger",
  neutral: "bg-tone-neutral-bg text-tone-neutral",
}
