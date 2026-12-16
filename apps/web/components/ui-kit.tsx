"use client"

/**
 * Small layout pieces shared by every admin page: page header, cards,
 * stat tiles, status badges, empty/error states, fields and thumbnails.
 */

import { useState, type ReactNode } from "react"
import { cn } from "@workspace/ui/lib/utils"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import {
  LucideArrowLeft,
  LucideEye,
  LucideEyeOff,
  LucideImageOff,
  LucideRefreshCw,
} from "lucide-react"
import { TONE_CLASSES, type StatusMeta, type Tone } from "@/lib/status"
import { swatchFor } from "@/lib/format"
import { errorMessage } from "@/lib/api"

export function PageHeader({
  title,
  description,
  eyebrow,
  actions,
}: {
  title: ReactNode
  description?: ReactNode
  eyebrow?: ReactNode
  actions?: ReactNode
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1 text-xs font-semibold tracking-[0.14em] text-primary uppercase">
            {eyebrow}
          </p>
        )}
        <h1 className="text-3xl font-semibold text-balance md:text-[2.15rem]">{title}</h1>
        {description && (
          <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

export function Card({
  className,
  children,
  ...props
}: React.ComponentProps<"section">) {
  return (
    <section
      className={cn(
        "rounded-2xl border bg-card text-card-foreground shadow-[0_1px_2px_rgb(60_30_20/0.04),0_8px_24px_-12px_rgb(60_30_20/0.08)]",
        className
      )}
      {...props}
    >
      {children}
    </section>
  )
}

export function CardHeader({
  title,
  description,
  action,
  className,
}: {
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex items-start justify-between gap-4 px-5 pt-5 md:px-6", className)}>
      <div className="min-w-0">
        <h2 className="text-lg font-semibold">{title}</h2>
        {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  )
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  loading,
  emphasis,
}: {
  label: string
  value: ReactNode
  hint?: ReactNode
  icon?: typeof LucideArrowLeft
  loading?: boolean
  emphasis?: boolean
}) {
  return (
    <Card
      className={cn(
        "relative overflow-hidden p-5",
        emphasis && "border-transparent bg-primary text-primary-foreground"
      )}
    >
      <div className="flex items-center justify-between">
        <p
          className={cn(
            "text-xs font-semibold tracking-[0.1em] uppercase",
            emphasis ? "text-primary-foreground/75" : "text-muted-foreground"
          )}
        >
          {label}
        </p>
        {Icon && (
          <span
            className={cn(
              "flex size-8 items-center justify-center rounded-full",
              emphasis ? "bg-primary-foreground/15" : "bg-secondary text-primary"
            )}
          >
            <Icon className="size-4" />
          </span>
        )}
      </div>
      {loading ? (
        <Skeleton className="mt-3 h-9 w-28" />
      ) : (
        <p className="mt-2 font-heading text-[2rem] leading-tight font-semibold tabular-nums">
          {value}
        </p>
      )}
      {hint && (
        <p
          className={cn(
            "mt-1 text-xs",
            emphasis ? "text-primary-foreground/75" : "text-muted-foreground"
          )}
        >
          {hint}
        </p>
      )}
    </Card>
  )
}

export function ToneBadge({
  tone,
  children,
  className,
}: {
  tone: Tone
  children: ReactNode
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium whitespace-nowrap",
        TONE_CLASSES[tone],
        className
      )}
    >
      {children}
    </span>
  )
}

export function StatusBadge({ meta }: { meta: StatusMeta }) {
  const Icon = meta.icon
  return (
    <ToneBadge tone={meta.tone}>
      <Icon className="size-3.5" />
      {meta.label}
    </ToneBadge>
  )
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: typeof LucideArrowLeft
  title: string
  description?: ReactNode
  action?: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex flex-col border-2 border-dashed border-ring/70 items-center justify-center rounded-2xl px-6 py-14 text-center",
        className
      )}
    >
      <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
        <Icon className="size-5" />
      </span>
      <p className="font-heading text-lg font-semibold">{title}</p>
      {description && (
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-tone-danger/20 bg-tone-danger-bg/50 px-6 py-12 text-center">
      <p className="font-heading text-lg font-semibold text-tone-danger">
        That didn&apos;t load
      </p>
      <p className="mt-1 max-w-md text-sm text-muted-foreground">{errorMessage(error)}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
          <LucideRefreshCw /> Try again
        </Button>
      )}
    </div>
  )
}

export function Field({
  label,
  htmlFor,
  error,
  hint,
  children,
  className,
}: {
  label: ReactNode
  htmlFor?: string
  error?: string
  hint?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn("grid gap-1.5", className)}>
      <Label htmlFor={htmlFor} className="text-[0.8rem] font-semibold text-foreground/85">
        {label}
      </Label>
      {children}
      {error ? (
        <p className="text-xs text-destructive">{error}</p>
      ) : (
        hint && <p className="text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  )
}

/** Plain <img>: product images live on an external CDN the optimizer isn't configured for. */
export function Thumb({
  src,
  alt,
  className,
}: {
  src?: string
  alt: string
  className?: string
}) {
  return (
    <div
      className={cn(
        "relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted ring-1 ring-border",
        className
      )}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} className="size-full object-cover" loading="lazy" />
      ) : (
        <LucideImageOff className="size-4 text-muted-foreground" />
      )}
    </div>
  )
}

export function Swatch({ color, className }: { color: string; className?: string }) {
  return (
    <span
      title={color}
      className={cn("inline-block size-3.5 shrink-0 rounded-full ring-1 ring-black/10", className)}
      style={{ backgroundColor: swatchFor(color) }}
    />
  )
}

export const inputClass = "h-10 bg-card"

/** Password field with a show/hide toggle. Accepts every <input> prop, including react-hook-form's register(). */
export function PasswordInput({ className, ...props }: Omit<React.ComponentProps<"input">, "type">) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="relative">
      <Input
        {...props}
        type={visible ? "text" : "password"}
        className={cn(inputClass, "pr-10", className)}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-lg text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none"
      >
        {visible ? <LucideEyeOff className="size-4" /> : <LucideEye className="size-4" />}
      </button>
    </div>
  )
}
