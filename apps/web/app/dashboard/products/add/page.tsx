"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"
import {
  LucideCopy,
  LucideImagePlus,
  LucideLoader2,
  LucidePlus,
  LucideTrash2,
  LucideTriangleAlert,
} from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Textarea } from "@workspace/ui/components/textarea"
import { cn } from "@workspace/ui/lib/utils"
import { useCreateProduct } from "@/lib/hooks/useProducts"
import { errorMessage } from "@/lib/api"
import { discountedPrice, formatNaira, swatchFor } from "@/lib/format"
import { Card, CardHeader, Field, PageHeader, inputClass } from "@/components/ui-kit"
import {
  ColorInput,
  ImagePicker,
  StockStepper,
  useObjectUrl,
} from "@/components/product-inputs"

type VariantForm = {
  color: string
  size: string
  stock_quantity: number
  /** One photo per variant; the API matches photos to variants by position. */
  image: File | null
}

type ProductForm = {
  name: string
  description: string
  base_price: number
  discount_percentage: number
  variants: VariantForm[]
}

const EMPTY_VARIANT: VariantForm = { color: "", size: "", stock_quantity: 1, image: null }
const COMMON_SIZES = ["Mini", "Small", "Medium", "Large", "One size"]

/** Same colour + size twice is rejected by the API ("Variant already exists"). */
function comboKey(v: Pick<VariantForm, "color" | "size">) {
  return `${v.color.trim().toLowerCase()}|${v.size.trim().toLowerCase()}`
}

export default function AddProductPage() {
  const router = useRouter()
  const create = useCreateProduct()

  const {
    register,
    control,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors, isSubmitted },
  } = useForm<ProductForm>({
    defaultValues: {
      name: "",
      description: "",
      base_price: undefined,
      discount_percentage: 0,
      variants: [EMPTY_VARIANT],
    },
  })

  const { fields, append, insert, remove } = useFieldArray({ control, name: "variants" })
  const watched = useWatch({ control })
  const variants = watched.variants ?? []

  // Live summary for the section header
  const pieces = variants.reduce((sum, v) => sum + (Number(v?.stock_quantity) || 0), 0)
  const colourCount = new Set(
    variants.map((v) => v?.color?.trim().toLowerCase()).filter(Boolean)
  ).size

  const comboCounts = new Map<string, number>()
  variants.forEach((v) => {
    if (!v?.color?.trim()) return
    const key = comboKey({ color: v.color, size: v.size ?? "" })
    comboCounts.set(key, (comboCounts.get(key) ?? 0) + 1)
  })
  const isDuplicate = (index: number) => {
    const v = variants[index]
    if (!v?.color?.trim()) return false
    return (comboCounts.get(comboKey({ color: v.color, size: v.size ?? "" })) ?? 0) > 1
  }

  /** Fill variants that have no photo yet, then add a new variant for each remaining photo. */
  const addFromPhotos = (files: File[]) => {
    const photos = files.filter((f) => f.type.startsWith("image/"))
    if (!photos.length) return
    const current = getValues("variants")
    let rest = photos
    current.forEach((v, i) => {
      if (!v.image && rest[0]) {
        setValue(`variants.${i}.image`, rest[0], { shouldValidate: isSubmitted })
        rest = rest.slice(1)
      }
    })
    if (rest.length) append(rest.map((image) => ({ ...EMPTY_VARIANT, image })))
    toast.success(`${photos.length} photo${photos.length === 1 ? "" : "s"} added`)
  }

  const onSubmit = (form: ProductForm) => {
    create.mutate(
      {
        body: {
          name: form.name.trim(),
          description: form.description.trim(),
          base_price: Number(form.base_price),
          discount_percentage: Number(form.discount_percentage) || 0,
          variants: form.variants.map((v) => ({
            color: v.color.trim(),
            size: v.size.trim(),
            stock_quantity: Number(v.stock_quantity),
          })),
        },
        images: form.variants.map((v) => v.image as File),
      },
      {
        onSuccess: () => {
          toast.success(`${form.name} is live in the shop`)
          router.push("/dashboard/products")
        },
        onError: (err) => toast.error(errorMessage(err)),
      }
    )
  }

  const onInvalid = () => {
    if (errors.variants || getValues("variants").some((v) => !v.image)) {
      toast.error("Check the variants — each needs a photo and a colour")
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit, onInvalid)} noValidate>
      <PageHeader
        eyebrow="New listing"
        title="Add a product"
        description="Describe the piece once, then add a variant for each colour or size you make it in."
        actions={
          <>
            <Button variant="outline" render={<Link href="/dashboard/products" />}>
              Cancel
            </Button>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending && <LucideLoader2 className="animate-spin" />}
              Publish product
            </Button>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div className="grid min-w-0 content-start gap-6">
          <Card className="pb-6">
            <CardHeader title="Details" description="What customers see on the product page." />
            <div className="mt-5 grid gap-5 px-5 md:px-6">
              <Field label="Name" htmlFor="name" error={errors.name?.message}>
                <Input
                  id="name"
                  className={inputClass}
                  placeholder="e.g. Chunky Shell Tote — Sage"
                  maxLength={200}
                  aria-invalid={Boolean(errors.name)}
                  {...register("name", { required: "Give the product a name" })}
                />
              </Field>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Price (₦)" htmlFor="base_price" error={errors.base_price?.message}>
                  <Input
                    id="base_price"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    className={inputClass}
                    placeholder="25000"
                    aria-invalid={Boolean(errors.base_price)}
                    {...register("base_price", {
                      required: "Set a price",
                      valueAsNumber: true,
                      min: { value: 1, message: "Price must be above zero" },
                    })}
                  />
                </Field>
                <Field
                  label="Discount (%)"
                  htmlFor="discount_percentage"
                  error={errors.discount_percentage?.message}
                  hint="0 for no discount. Up to 90%."
                >
                  <Input
                    id="discount_percentage"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={90}
                    className={inputClass}
                    aria-invalid={Boolean(errors.discount_percentage)}
                    {...register("discount_percentage", {
                      valueAsNumber: true,
                      min: { value: 0, message: "Can't be negative" },
                      max: { value: 90, message: "At most 90%" },
                    })}
                  />
                </Field>
              </div>

              <Field
                label="Description"
                htmlFor="description"
                error={errors.description?.message}
                hint="Yarn, stitch, size, lining and care — the details that sell handmade."
              >
                <Textarea
                  id="description"
                  className="min-h-32 bg-card"
                  maxLength={5000}
                  placeholder="Hand-crocheted in 100% cotton yarn with a lined interior and wooden handles…"
                  aria-invalid={Boolean(errors.description)}
                  {...register("description", { required: "Add a short description" })}
                />
              </Field>
            </div>
          </Card>

          <Card className="pb-6">
            <CardHeader
              title="Variants"
              description={
                <>
                  Each colour or size you make, with its own photo and stock.{" "}
                  <span className="font-medium text-foreground">
                    {fields.length} variant{fields.length === 1 ? "" : "s"} · {colourCount} colour
                    {colourCount === 1 ? "" : "s"} · {pieces} piece{pieces === 1 ? "" : "s"}
                  </span>
                </>
              }
              action={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => append(EMPTY_VARIANT)}
                >
                  <LucidePlus /> Add variant
                </Button>
              }
            />

            <datalist id="variant-sizes">
              {COMMON_SIZES.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>

            <div className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(232px,1fr))] gap-4 px-5 md:px-6">
              {fields.map((field, index) => {
                const err = errors.variants?.[index]
                const duplicate = isDuplicate(index)
                return (
                  <div
                    key={field.id}
                    className={cn(
                      "flex flex-col overflow-hidden rounded-xl border bg-background/60 transition-colors",
                      (err || duplicate) && "border-tone-danger/40"
                    )}
                  >
                    {/* Photo with overlaid number and actions */}
                    <div className="relative p-2.5 pb-0">
                      <Controller
                        control={control}
                        name={`variants.${index}.image`}
                        rules={{ validate: (file) => Boolean(file) || "Add a photo" }}
                        render={({ field: f, fieldState }) => (
                          <ImagePicker
                            file={f.value}
                            onChange={f.onChange}
                            invalid={Boolean(fieldState.error)}
                            className="aspect-[4/5] w-full"
                            label="Add photo"
                            hint="Click or drop an image"
                          />
                        )}
                      />
                      <span className="pointer-events-none absolute top-5 left-5 rounded-full bg-card/90 px-2 py-0.5 text-xs font-semibold shadow-sm backdrop-blur">
                        #{index + 1}
                      </span>
                      <div className="absolute top-4 right-4 flex gap-1">
                        <Button
                          type="button"
                          variant="secondary"
                          size="icon-sm"
                          title="Duplicate — e.g. same colour, another size"
                          aria-label={`Duplicate variant ${index + 1}`}
                          className="bg-card/90 shadow-sm backdrop-blur hover:bg-card"
                          onClick={() => insert(index + 1, { ...getValues(`variants.${index}`) })}
                        >
                          <LucideCopy />
                        </Button>
                        {fields.length > 1 && (
                          <Button
                            type="button"
                            variant="secondary"
                            size="icon-sm"
                            aria-label={`Remove variant ${index + 1}`}
                            className="bg-card/90 text-tone-danger shadow-sm backdrop-blur hover:bg-card hover:text-tone-danger"
                            onClick={() => remove(index)}
                          >
                            <LucideTrash2 />
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Fields */}
                    <div className="grid gap-3 p-3">
                      <Field label="Colour" error={err?.color?.message}>
                        <Controller
                          control={control}
                          name={`variants.${index}.color`}
                          rules={{ required: "Pick a colour" }}
                          render={({ field: f }) => (
                            <ColorInput
                              value={f.value}
                              onChange={f.onChange}
                              invalid={Boolean(err?.color)}
                            />
                          )}
                        />
                      </Field>
                      <div className="grid grid-cols-2 gap-2.5">
                        <Field label="Size">
                          <Input
                            list="variant-sizes"
                            className={inputClass}
                            placeholder="One size"
                            maxLength={50}
                            {...register(`variants.${index}.size`)}
                          />
                        </Field>
                        <Field label="In stock" error={err?.stock_quantity?.message}>
                          <Controller
                            control={control}
                            name={`variants.${index}.stock_quantity`}
                            rules={{
                              validate: (n) => Number.isFinite(n) || "Required",
                            }}
                            render={({ field: f }) => (
                              <StockStepper
                                value={f.value}
                                onChange={f.onChange}
                                invalid={Boolean(err?.stock_quantity)}
                              />
                            )}
                          />
                        </Field>
                      </div>
                      {err?.image?.message && (
                        <p className="text-xs text-destructive">{err.image.message}</p>
                      )}
                      {duplicate && (
                        <p className="flex items-start gap-1.5 rounded-md bg-tone-danger-bg px-2 py-1.5 text-xs text-tone-danger">
                          <LucideTriangleAlert className="mt-px size-3.5 shrink-0" />
                          Same colour and size as another variant — change one.
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}

              <AddPhotosTile onAddBlank={() => append(EMPTY_VARIANT)} onPhotos={addFromPhotos} />
            </div>
          </Card>
        </div>

        {/* Live preview */}
        <aside className="xl:sticky xl:top-20 xl:self-start">
          <p className="mb-3 text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            Shop preview
          </p>
          <Preview
            name={watched.name}
            price={Number(watched.base_price) || 0}
            discount={Number(watched.discount_percentage) || 0}
            variants={variants.map((v) => ({ color: v?.color ?? "", image: v?.image ?? null }))}
          />
        </aside>
      </div>
    </form>
  )
}

/** Last tile in the grid: drop or pick several photos to create a variant for each. */
function AddPhotosTile({
  onAddBlank,
  onPhotos,
}: {
  onAddBlank: () => void
  onPhotos: (files: File[]) => void
}) {
  const [dragging, setDragging] = useState(false)
  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragging(false)
        onPhotos(Array.from(e.dataTransfer.files ?? []))
      }}
      className={cn(
        "flex min-h-72 flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-ring/70 bg-muted/30 p-5 text-center transition-colors",
        dragging && "border-primary bg-accent"
      )}
    >
      <span className="flex size-11 items-center justify-center rounded-full bg-secondary text-primary">
        <LucideImagePlus className="size-5" />
      </span>
      <div>
        <p className="font-heading text-base font-semibold">Drop photos here</p>
        <p className="mt-0.5 text-xs text-muted-foreground">One new variant per photo</p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Button type="button" size="sm" render={<label />} nativeButton={false}>
          Upload photos
          <input
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            onChange={(e) => {
              onPhotos(Array.from(e.target.files ?? []))
              e.target.value = ""
            }}
          />
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={onAddBlank}>
          <LucidePlus /> Blank
        </Button>
      </div>
    </div>
  )
}

function Preview({
  name,
  price,
  discount,
  variants,
}: {
  name?: string
  price: number
  discount: number
  variants: Array<{ color: string; image: File | null }>
}) {
  const [selected, setSelected] = useState(0)
  const index = Math.min(selected, Math.max(0, variants.length - 1))
  const url = useObjectUrl(variants[index]?.image ?? variants.find((v) => v.image)?.image)
  const colored = variants
    .map((v, i) => ({ ...v, i }))
    .filter((v) => v.color.trim())
    // one swatch per colour, pointing at its first variant
    .filter(
      (v, _, all) =>
        all.findIndex((o) => o.color.trim().toLowerCase() === v.color.trim().toLowerCase()) ===
        all.indexOf(v)
    )

  return (
    <Card className="overflow-hidden">
      <div className="relative aspect-[4/5] bg-muted">
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="" className="size-full object-cover" />
        ) : (
          <div className="absolute inset-4 flex items-center justify-center rounded-xl border-2 border-dashed border-ring/70 text-sm text-muted-foreground">
            Variant photo
          </div>
        )}
        {discount > 0 && (
          <span className="absolute top-3 left-3 rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground">
            −{discount}%
          </span>
        )}
      </div>
      <div className="grid gap-2 p-4">
        <p className="font-heading text-lg leading-snug font-semibold">
          {name || "Your product name"}
        </p>
        <p className="flex items-baseline gap-2">
          <span className="font-semibold tabular-nums">
            {formatNaira(discountedPrice(price, discount))}
          </span>
          {discount > 0 && (
            <s className="text-sm text-muted-foreground tabular-nums">{formatNaira(price)}</s>
          )}
        </p>
        {colored.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {colored.map((v) => (
              <button
                key={v.i}
                type="button"
                title={v.color}
                aria-label={`Preview ${v.color}`}
                onClick={() => setSelected(v.i)}
                className={cn(
                  "size-5 rounded-full ring-1 ring-black/10 transition-transform hover:scale-110",
                  index === v.i && "ring-2 ring-primary ring-offset-2 ring-offset-card"
                )}
                style={{ backgroundColor: swatchFor(v.color) }}
              />
            ))}
          </div>
        )}
      </div>
    </Card>
  )
}
