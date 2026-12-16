"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import type { ColumnDef } from "@tanstack/react-table"
import { toast } from "sonner"
import {
  LucideArchive,
  LucideEllipsis,
  LucideLayoutGrid,
  LucideList,
  LucidePackage,
  LucidePencil,
  LucidePlus,
  LucideSearch,
  LucideTriangleAlert,
  LucideLayers,
} from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Skeleton } from "@workspace/ui/components/skeleton"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { cn } from "@workspace/ui/lib/utils"
import { useArchiveProduct, useGetProducts } from "@/lib/hooks/useProducts"
import { useSalesReport } from "@/lib/hooks/useAccount"
import { errorMessage } from "@/lib/api"
import { discountedPrice, formatNaira, lagosToday, totalStock } from "@/lib/format"
import type { Product } from "@/lib/types"
import {
  Card,
  EmptyState,
  ErrorState,
  PageHeader,
  StatCard,
  Swatch,
  Thumb,
  ToneBadge,
} from "@/components/ui-kit"
import { DataTable, Pagination } from "@/components/table"

const LIMIT = 20
const LOW = 3

type StatusFilter = "all" | "live" | "archived"

function Price({ product }: { product: Product }) {
  if (!product.discount_percentage) {
    return <span className="font-semibold tabular-nums">{formatNaira(product.base_price)}</span>
  }
  return (
    <span className="grid leading-tight">
      <span className="font-semibold tabular-nums">
        {formatNaira(discountedPrice(product.base_price, product.discount_percentage))}
      </span>
      <span className="text-xs text-muted-foreground tabular-nums">
        <s>{formatNaira(product.base_price)}</s> · {product.discount_percentage}% off
      </span>
    </span>
  )
}

function Stock({ product }: { product: Product }) {
  const stock = totalStock(product.variants)
  const low = product.variants.some((v) => v.is_active !== false && v.stock_quantity <= LOW)
  return (
    <span className={cn("inline-flex items-center gap-1.5 tabular-nums", low && "text-tone-warning")}>
      {low && <LucideTriangleAlert className="size-3.5" />}
      {stock}
    </span>
  )
}

function Swatches({ product }: { product: Product }) {
  const colors = [...new Set(product.variants.map((v) => v.color))]
  return (
    <span className="flex items-center gap-1">
      {colors.slice(0, 6).map((c) => (
        <Swatch key={c} color={c} />
      ))}
      {colors.length > 6 && (
        <span className="text-xs text-muted-foreground">+{colors.length - 6}</span>
      )}
    </span>
  )
}

function LiveBadge({ product }: { product: Product }) {
  return product.is_active === false ? (
    <ToneBadge tone="neutral">Archived</ToneBadge>
  ) : (
    <ToneBadge tone="success">
      <span className="size-1.5 rounded-full bg-current" /> Live
    </ToneBadge>
  )
}

function RowActions({ product }: { product: Product }) {
  const router = useRouter()
  const archive = useArchiveProduct()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon-sm" aria-label={`Actions for ${product.name}`} />}
        onClick={(e) => e.stopPropagation()}
      >
        <LucideEllipsis />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
        <DropdownMenuItem onClick={() => router.push(`/dashboard/products/${product.id}`)}>
          <LucidePencil /> Edit
        </DropdownMenuItem>
        {product.is_active !== false && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={() =>
                archive.mutate(product.id, {
                  onSuccess: () => toast.success(`${product.name} archived`),
                  onError: (err) => toast.error(errorMessage(err)),
                })
              }
            >
              <LucideArchive /> Archive
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const columns: ColumnDef<Product>[] = [
  {
    id: "product",
    header: "Product",
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <Thumb src={row.original.variants[0]?.image_url} alt={row.original.name} className="size-12" />
        <div className="min-w-0">
          <p className="truncate font-medium">{row.original.name}</p>
          <p className="truncate text-xs text-muted-foreground">
            {row.original.variants.length} variant{row.original.variants.length === 1 ? "" : "s"}
          </p>
        </div>
      </div>
    ),
  },
  {
    id: "colors",
    header: "Colours",
    meta: { className: "hidden md:table-cell" },
    cell: ({ row }) => <Swatches product={row.original} />,
  },
  {
    id: "price",
    header: "Price",
    cell: ({ row }) => <Price product={row.original} />,
  },
  {
    id: "stock",
    header: "In stock",
    meta: { className: "text-right" },
    cell: ({ row }) => <Stock product={row.original} />,
  },
  {
    id: "status",
    header: "Status",
    meta: { className: "hidden sm:table-cell" },
    cell: ({ row }) => <LiveBadge product={row.original} />,
  },
  {
    id: "actions",
    header: "",
    meta: { className: "w-12 text-right" },
    cell: ({ row }) => <RowActions product={row.original} />,
  },
]

export default function ProductsPage() {
  const router = useRouter()
  const [page, setPage] = useState(1)
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState<StatusFilter>("all")
  const [view, setView] = useState<"list" | "grid">("list")

  const { data, isLoading, isFetching, error, refetch } = useGetProducts(page, LIMIT)
  const today = lagosToday()
  const { data: report, isLoading: reportLoading } = useSalesReport({
    from: today,
    to: today,
    low_stock_threshold: LOW,
    top_products: 1,
  })

  const products = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (data?.items ?? []).filter((p) => {
      if (status === "live" && p.is_active === false) return false
      if (status === "archived" && p.is_active !== false) return false
      if (!q) return true
      return (
        p.name.toLowerCase().includes(q) ||
        p.slug?.toLowerCase().includes(q) ||
        p.variants.some((v) => v.color.toLowerCase().includes(q))
      )
    })
  }, [data, query, status])

  const piecesOnPage = (data?.items ?? []).reduce((sum, p) => sum + totalStock(p.variants), 0)

  return (
    <>
      <PageHeader
        eyebrow="Catalogue"
        title="Products"
        description="Bags, pouches and everything else on the shelf."
        actions={
          <Button render={<Link href="/dashboard/products/add" />}>
            <LucidePlus /> Add product
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Listings"
          icon={LucidePackage}
          loading={isLoading}
          value={data?.total ?? "—"}
          hint="Including archived"
        />
        <StatCard
          label="Pieces in stock"
          icon={LucideLayers}
          loading={isLoading}
          value={piecesOnPage}
          hint={data && data.total > LIMIT ? "On this page" : "Across all variants"}
        />
        <StatCard
          label="Running low"
          icon={LucideTriangleAlert}
          loading={reportLoading}
          value={report?.low_stock?.length ?? "—"}
          hint={`Variants with ${LOW} or fewer left`}
        />
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center md:px-6">
          <div className="relative flex-1">
            <LucideSearch className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by name or colour"
              className="h-9 bg-background pl-9"
              aria-label="Filter products"
            />
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-lg bg-muted p-0.5 text-sm">
              {(["all", "live", "archived"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  className={cn(
                    "rounded-md px-3 py-1 font-medium capitalize transition-colors",
                    status === s
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="flex rounded-lg bg-muted p-0.5">
              {(
                [
                  ["list", LucideList],
                  ["grid", LucideLayoutGrid],
                ] as const
              ).map(([v, Icon]) => (
                <button
                  key={v}
                  type="button"
                  aria-label={`${v} view`}
                  aria-pressed={view === v}
                  onClick={() => setView(v)}
                  className={cn(
                    "rounded-md p-1.5 transition-colors",
                    view === v
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Icon className="size-4" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {error ? (
          <div className="p-5">
            <ErrorState error={error} onRetry={() => refetch()} />
          </div>
        ) : !isLoading && products.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={LucidePackage}
              title={data?.items.length ? "Nothing matches" : "No products yet"}
              description={
                data?.items.length
                  ? "Try another name or colour."
                  : "Add your first bag to start selling."
              }
              action={
                !data?.items.length && (
                  <Button render={<Link href="/dashboard/products/add" />}>
                    <LucidePlus /> Add product
                  </Button>
                )
              }
            />
          </div>
        ) : view === "list" ? (
          <DataTable
            columns={columns}
            data={products}
            loading={isLoading || isFetching}
            onRowClick={(p) => router.push(`/dashboard/products/${p.id}`)}
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 p-4 md:grid-cols-3 md:p-6 xl:grid-cols-4">
            {isLoading
              ? Array.from({ length: 8 }).map((_, i) => (
                  <Skeleton key={i} className="aspect-[4/5] rounded-xl" />
                ))
              : products.map((p) => (
                  <Link
                    key={p.id}
                    href={`/dashboard/products/${p.id}`}
                    className="group overflow-hidden rounded-xl border bg-background transition-shadow hover:shadow-md"
                  >
                    <div className="relative">
                      <Thumb
                        src={p.variants[0]?.image_url}
                        alt={p.name}
                        className="aspect-square size-auto w-full rounded-none ring-0 [&_img]:transition-transform [&_img]:duration-500 group-hover:[&_img]:scale-105"
                      />
                      <span className="absolute top-2 left-2">
                        <LiveBadge product={p} />
                      </span>
                      {p.discount_percentage > 0 && (
                        <span className="absolute top-2 right-2 rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
                          −{p.discount_percentage}%
                        </span>
                      )}
                    </div>
                    <div className="grid gap-2 p-3">
                      <p className="truncate font-medium">{p.name}</p>
                      <div className="flex items-end justify-between gap-2">
                        <Price product={p} />
                        <span className="text-xs text-muted-foreground">
                          <Stock product={p} /> left
                        </span>
                      </div>
                      <Swatches product={p} />
                    </div>
                  </Link>
                ))}
          </div>
        )}

        {data && data.total > LIMIT && (
          <Pagination
            page={data.page}
            limit={data.limit}
            total={data.total}
            onPageChange={setPage}
            noun="products"
          />
        )}
      </Card>
    </>
  )
}
