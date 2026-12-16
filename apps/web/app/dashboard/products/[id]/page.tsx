"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"
import { LucideLoader2, LucideMinus, LucidePlus, LucideSave } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Textarea } from "@workspace/ui/components/textarea"
import { Switch } from "@workspace/ui/components/switch"
import { Skeleton } from "@workspace/ui/components/skeleton"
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
  useAddVariant,
  useGetProduct,
  useUpdateProduct,
  useUpdateVariant,
} from "@/lib/hooks/useProducts"
import { errorMessage } from "@/lib/api"
import { discountedPrice, formatNaira, totalStock } from "@/lib/format"
import type { Product, Variant } from "@/lib/types"
import {
  Card,
  CardHeader,
  ErrorState,
  Field,
  PageHeader,
  ToneBadge,
  inputClass,
} from "@/components/ui-kit"
import { ColorInput, ImagePicker } from "@/components/product-inputs"

type DetailsForm = {
  name: string
  description: string
  base_price: number
  discount_percentage: number
}

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>()
  const { data: product, isLoading, error, refetch } = useGetProduct(id)

  if (error) {
    return (
      <>
        <PageHeader title="Product" />
        <ErrorState error={error} onRetry={() => refetch()} />
      </>
    )
  }

  if (isLoading || !product) {
    return (
      <>
        <PageHeader title={<Skeleton className="h-10 w-72" />} />
        <div className="grid gap-6">
          <Skeleton className="h-80 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      </>
    )
  }

  return <ProductEditor product={product} />
}

function ProductEditor({ product }: { product: Product }) {
  const update = useUpdateProduct(product.id)
  const live = product.is_active !== false

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isDirty },
  } = useForm<DetailsForm>()

  useEffect(() => {
    reset({
      name: product.name,
      description: product.description,
      base_price: product.base_price,
      discount_percentage: product.discount_percentage,
    })
  }, [product, reset])

  const watched = useWatch({ control, name: ["base_price", "discount_percentage"] })
  const price = Number(watched[0]) || 0
  const discount = Number(watched[1]) || 0

  const onSave = (form: DetailsForm) =>
    update.mutate(
      {
        name: form.name.trim(),
        description: form.description.trim(),
        base_price: Number(form.base_price),
        discount_percentage: Number(form.discount_percentage) || 0,
      },
      {
        onSuccess: () => toast.success("Changes saved"),
        onError: (err) => toast.error(errorMessage(err)),
      }
    )

  const toggleLive = (next: boolean) =>
    update.mutate(
      { is_active: next },
      {
        onSuccess: () =>
          toast.success(next ? "Back in the shop" : "Archived — hidden from the shop"),
        onError: (err) => toast.error(errorMessage(err)),
      }
    )

  return (
    <>
      <PageHeader
        eyebrow={product.slug ? `/${product.slug}` : "Product"}
        title={product.name}
        description={
          <span className="mt-1 flex flex-wrap items-center gap-2">
            {live ? <ToneBadge tone="success">Live</ToneBadge> : <ToneBadge tone="neutral">Archived</ToneBadge>}
            <span>
              {product.variants.length} variant{product.variants.length === 1 ? "" : "s"} ·{" "}
              {totalStock(product.variants)} in stock
            </span>
          </span>
        }
        actions={
          <label className="flex h-9 items-center gap-3 rounded-lg border bg-card px-3 text-sm font-medium">
            {live ? "Visible in shop" : "Hidden from shop"}
            <Switch
              checked={live}
              disabled={update.isPending}
              onCheckedChange={(checked) => toggleLive(Boolean(checked))}
            />
          </label>
        }
      />

      <div className="grid gap-6">
        <form onSubmit={handleSubmit(onSave)} noValidate>
          <Card className="pb-6">
            <CardHeader
              title="Details"
              description={
                discount > 0
                  ? `Customers pay ${formatNaira(discountedPrice(price, discount))}`
                  : "Name, price and description"
              }
              action={
                <Button type="submit" size="sm" disabled={!isDirty || update.isPending}>
                  {update.isPending ? <LucideLoader2 className="animate-spin" /> : <LucideSave />}
                  Save changes
                </Button>
              }
            />
            <div className="mt-5 grid gap-5 px-5 md:px-6">
              <div className="grid gap-5 lg:grid-cols-[2fr_1fr_1fr]">
                <Field label="Name" htmlFor="name" error={errors.name?.message}>
                  <Input
                    id="name"
                    className={inputClass}
                    maxLength={200}
                    aria-invalid={Boolean(errors.name)}
                    {...register("name", { required: "Name is required" })}
                  />
                </Field>
                <Field label="Price (₦)" htmlFor="base_price" error={errors.base_price?.message}>
                  <Input
                    id="base_price"
                    type="number"
                    min={1}
                    className={inputClass}
                    aria-invalid={Boolean(errors.base_price)}
                    {...register("base_price", {
                      valueAsNumber: true,
                      required: "Set a price",
                      min: { value: 1, message: "Must be above zero" },
                    })}
                  />
                </Field>
                <Field
                  label="Discount (%)"
                  htmlFor="discount_percentage"
                  error={errors.discount_percentage?.message}
                >
                  <Input
                    id="discount_percentage"
                    type="number"
                    min={0}
                    max={90}
                    className={inputClass}
                    {...register("discount_percentage", {
                      valueAsNumber: true,
                      min: { value: 0, message: "Can't be negative" },
                      max: { value: 90, message: "At most 90%" },
                    })}
                  />
                </Field>
              </div>
              <Field label="Description" htmlFor="description" error={errors.description?.message}>
                <Textarea
                  id="description"
                  className="min-h-32 bg-card"
                  maxLength={5000}
                  {...register("description", { required: "Description is required" })}
                />
              </Field>
            </div>
          </Card>
        </form>

        <Card className="pb-6">
          <CardHeader
            title="Variants"
            description="Adjust stock as you finish or sell pieces. Hide a variant to stop selling it."
            action={<AddVariantButton productId={product.id} />}
          />
          <div className="mt-5 grid gap-3 px-5 md:px-6">
            {product.variants.map((variant) => (
              // Keyed on the saved values so the row starts fresh after each save
              <VariantRow
                key={`${variant.id}:${variant.color}:${variant.size}:${variant.stock_quantity}:${variant.image_url}:${variant.is_active}`}
                productId={product.id}
                variant={variant}
              />
            ))}
          </div>
        </Card>
      </div>
    </>
  )
}

function VariantRow({ productId, variant }: { productId: string; variant: Variant }) {
  const update = useUpdateVariant(productId)
  const [color, setColor] = useState(variant.color)
  const [size, setSize] = useState(variant.size ?? "")
  const [delta, setDelta] = useState(0)
  const [image, setImage] = useState<File | null>(null)
  const active = variant.is_active !== false

  const dirty =
    color.trim() !== variant.color || size.trim() !== (variant.size ?? "") || delta !== 0 || image
  const nextStock = variant.stock_quantity + delta

  const save = () => {
    const body: Parameters<typeof update.mutate>[0]["body"] = {}
    if (color.trim() !== variant.color) body.color = color.trim()
    if (size.trim() !== (variant.size ?? "")) body.size = size.trim()
    if (delta !== 0) body.stock_delta = delta
    update.mutate(
      { variantId: variant.id, body, image: image ?? undefined },
      {
        onSuccess: () => toast.success(`${color} variant updated`),
        onError: (err) => toast.error(errorMessage(err)),
      }
    )
  }

  return (
    <div
      className={cn(
        "grid gap-4 rounded-xl border bg-background/60 p-4 transition-opacity sm:grid-cols-[96px_1fr]",
        !active && "opacity-60"
      )}
    >
      <ImagePicker
        file={image}
        currentUrl={variant.image_url}
        onChange={setImage}
        className="w-24"
        label="Photo"
      />
      <div className="grid gap-4 lg:grid-cols-[1.3fr_0.8fr_1.2fr_auto] lg:items-start">
        <Field label="Colour">
          <ColorInput value={color} onChange={setColor} />
        </Field>
        <Field label="Size">
          <Input
            className={inputClass}
            value={size}
            maxLength={50}
            placeholder="One size"
            onChange={(e) => setSize(e.target.value)}
          />
        </Field>
        <Field
          label="Stock"
          hint={
            delta !== 0 ? (
              <span className="tabular-nums">
                {variant.stock_quantity} → <b className="text-foreground">{nextStock}</b>
              </span>
            ) : (
              `${variant.stock_quantity} in stock now`
            )
          }
          error={nextStock < 0 ? "Stock can't go below zero" : undefined}
        >
          <div className="flex h-10 items-center rounded-lg border bg-card">
            <button
              type="button"
              aria-label="Remove one"
              onClick={() => setDelta((d) => d - 1)}
              className="flex h-full w-10 items-center justify-center text-muted-foreground hover:text-foreground"
            >
              <LucideMinus className="size-4" />
            </button>
            <input
              type="number"
              value={delta}
              onChange={(e) => setDelta(Number(e.target.value) || 0)}
              aria-label="Stock change"
              className="h-full w-full min-w-0 bg-transparent text-center font-medium tabular-nums outline-none"
            />
            <button
              type="button"
              aria-label="Add one"
              onClick={() => setDelta((d) => d + 1)}
              className="flex h-full w-10 items-center justify-center text-muted-foreground hover:text-foreground"
            >
              <LucidePlus className="size-4" />
            </button>
          </div>
        </Field>
        <div className="flex items-center gap-3 lg:flex-col lg:items-end lg:pt-6">
          <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            {active ? "Selling" : "Hidden"}
            <Switch
              checked={active}
              disabled={update.isPending}
              onCheckedChange={(checked) =>
                update.mutate(
                  { variantId: variant.id, body: { is_active: Boolean(checked) } },
                  { onError: (err) => toast.error(errorMessage(err)) }
                )
              }
            />
          </label>
          <Button
            size="sm"
            disabled={!dirty || nextStock < 0 || !color.trim() || update.isPending}
            onClick={save}
          >
            {update.isPending && <LucideLoader2 className="animate-spin" />}
            Save
          </Button>
        </div>
      </div>
    </div>
  )
}

function AddVariantButton({ productId }: { productId: string }) {
  const add = useAddVariant(productId)
  const [open, setOpen] = useState(false)
  const [color, setColor] = useState("")
  const [size, setSize] = useState("")
  const [stock, setStock] = useState(1)
  const [image, setImage] = useState<File | null>(null)

  const resetForm = () => {
    setColor("")
    setSize("")
    setStock(1)
    setImage(null)
  }

  return (
    <>
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
        <LucidePlus /> Add variant
      </Button>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          if (!next) resetForm()
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">New variant</DialogTitle>
            <DialogDescription>A new colour or size of this piece.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-[120px_1fr]">
            <ImagePicker file={image} onChange={setImage} className="w-[120px]" />
            <div className="grid gap-4">
              <Field label="Colour">
                <ColorInput value={color} onChange={setColor} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Size">
                  <Input
                    className={inputClass}
                    value={size}
                    placeholder="One size"
                    onChange={(e) => setSize(e.target.value)}
                  />
                </Field>
                <Field label="In stock">
                  <Input
                    type="number"
                    min={0}
                    className={inputClass}
                    value={stock}
                    onChange={(e) => setStock(Math.max(0, Number(e.target.value) || 0))}
                  />
                </Field>
              </div>
            </div>
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button
              disabled={!color.trim() || !image || add.isPending}
              onClick={() =>
                add.mutate(
                  {
                    body: { color: color.trim(), size: size.trim(), stock_quantity: stock },
                    image: image ?? undefined,
                  },
                  {
                    onSuccess: () => {
                      toast.success("Variant added")
                      setOpen(false)
                      resetForm()
                    },
                    onError: (err) => toast.error(errorMessage(err)),
                  }
                )
              }
            >
              {add.isPending && <LucideLoader2 className="animate-spin" />}
              Add variant
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
