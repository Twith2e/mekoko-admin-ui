"use client"

import { useEffect, useId, useMemo, useState } from "react"
import { LucideImagePlus, LucideMinus, LucidePlus, LucideRefreshCw } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { Input } from "@workspace/ui/components/input"
import { COMMON_COLORS, swatchFor } from "@/lib/format"

/** Object URL for a picked file, revoked when the file changes or the component unmounts. */
export function useObjectUrl(file?: File | null) {
  const url = useMemo(() => (file ? URL.createObjectURL(file) : undefined), [file])
  useEffect(() => {
    if (!url) return
    return () => URL.revokeObjectURL(url)
  }, [url])
  return url
}

export function ImagePicker({
  file,
  currentUrl,
  onChange,
  invalid,
  className,
  label = "Add photo",
  hint,
}: {
  file?: File | null
  currentUrl?: string
  onChange: (file: File | null) => void
  invalid?: boolean
  className?: string
  label?: string
  hint?: string
}) {
  const id = useId()
  const preview = useObjectUrl(file)
  const shown = preview ?? currentUrl
  const [dragging, setDragging] = useState(false)

  return (
    <label
      htmlFor={id}
      onDragOver={(e) => {
        e.preventDefault()
        setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragging(false)
        const dropped = e.dataTransfer.files?.[0]
        if (dropped?.type.startsWith("image/")) onChange(dropped)
      }}
      className={cn(
        "group relative flex aspect-square cursor-pointer flex-col items-center justify-center gap-1.5 overflow-hidden rounded-xl border-2 border-dashed bg-muted/50 text-center text-xs text-muted-foreground transition-colors hover:bg-accent/60",
        // Border is always present so the layout doesn't shift when a photo is picked
        shown ? "border-transparent" : "border-ring/70 hover:border-primary",
        dragging && "border-primary bg-accent",
        invalid && !shown && "border-tone-danger bg-tone-danger-bg text-tone-danger",
        className
      )}
    >
      {shown ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={shown} alt="" className="absolute inset-0 size-full object-cover" />
          <span className="absolute inset-x-2 bottom-2 flex items-center justify-center gap-1 rounded-lg bg-black/55 py-1 text-[0.7rem] font-medium text-white opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
            <LucideRefreshCw className="size-3" /> Replace
          </span>
        </>
      ) : (
        <>
          <LucideImagePlus className="size-5" />
          <span className="px-2 font-medium">{label}</span>
          {hint && <span className="px-3 text-[0.7rem] opacity-80">{hint}</span>}
        </>
      )}
      <input
        id={id}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => onChange(e.target.files?.[0] ?? null)}
      />
    </label>
  )
}

export function ColorInput({
  value,
  onChange,
  invalid,
  id,
}: {
  value: string
  onChange: (value: string) => void
  invalid?: boolean
  id?: string
}) {
  const listId = useId()
  return (
    <div className="grid gap-2">
      <div className="relative">
        <span
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 rounded-full ring-1 ring-black/10"
          style={{ backgroundColor: value ? swatchFor(value) : "transparent" }}
        />
        <Input
          id={id}
          list={listId}
          value={value}
          maxLength={50}
          onChange={(e) => onChange(e.target.value)}
          placeholder="e.g. Wine"
          aria-invalid={invalid}
          className="h-10 bg-card pl-9"
        />
        <datalist id={listId}>
          {COMMON_COLORS.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {COMMON_COLORS.slice(0, 8).map((c) => (
          <button
            key={c}
            type="button"
            title={c}
            aria-label={c}
            onClick={() => onChange(c)}
            className={cn(
              "size-5 rounded-full ring-1 ring-black/10 transition-transform hover:scale-110",
              value.toLowerCase() === c.toLowerCase() && "ring-2 ring-primary ring-offset-2 ring-offset-card"
            )}
            style={{ backgroundColor: swatchFor(c) }}
          />
        ))}
      </div>
    </div>
  )
}

/** Whole-number stock control with −/+ buttons that never goes below zero. */
export function StockStepper({
  value,
  onChange,
  invalid,
  id,
}: {
  value: number
  onChange: (value: number) => void
  invalid?: boolean
  id?: string
}) {
  const current = Number.isFinite(value) ? value : 0
  return (
    <div
      className={cn(
        "flex h-10 items-center rounded-lg border border-input bg-card focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50",
        invalid && "border-destructive"
      )}
    >
      <button
        type="button"
        aria-label="One fewer"
        disabled={current <= 0}
        onClick={() => onChange(Math.max(0, current - 1))}
        className="flex h-full w-9 shrink-0 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"
      >
        <LucideMinus className="size-3.5" />
      </button>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={0}
        value={Number.isFinite(value) ? value : ""}
        onChange={(e) =>
          onChange(e.target.value === "" ? NaN : Math.max(0, Math.floor(Number(e.target.value))))
        }
        className="h-full w-full min-w-0 [appearance:textfield] bg-transparent text-center text-sm font-semibold tabular-nums outline-none [&::-webkit-inner-spin-button]:appearance-none"
      />
      <button
        type="button"
        aria-label="One more"
        onClick={() => onChange(current + 1)}
        className="flex h-full w-9 shrink-0 items-center justify-center text-muted-foreground hover:text-foreground"
      >
        <LucidePlus className="size-3.5" />
      </button>
    </div>
  )
}
