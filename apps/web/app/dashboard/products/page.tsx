"use client"

import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { LucideBell, LucideSearch, Pencil } from "lucide-react"
import Link from "next/link"
import { Avatar, AvatarImage } from "@workspace/ui/components/avatar"
import { DashboardCard } from "@/components/dashboard-card"
import { DataTable } from "@/components/table"
import { ColumnDef } from "@tanstack/react-table"
import { Product } from "@/lib/types"
import Image from "next/image"
import { useGetProducts } from "@/lib/hooks/useProducts"

const columns: ColumnDef<Product>[] = [
  {
    id: "image",
    header: "Image",
    cell: ({ row }) => {
      const image = row.original.variants[0]?.image_url
      return image ? (
        <Image
          src={image}
          alt={row.original.name}
          width={40}
          height={40}
          className="h-10 w-10 rounded-md object-cover"
        />
      ) : (
        <div className="h-10 w-10 rounded-md bg-muted" />
      )
    },
  },
  {
    accessorKey: "name",
    header: "Product Name",
    cell: ({ row }) => (
      <div>
        <p className="font-medium">{row.original.name}</p>
        <span className="text-xs text-muted-foreground">
          {row.original.slug}
        </span>
      </div>
    ),
  },
  {
    accessorKey: "base_price",
    header: "Price (NGN)",
    cell: ({ row }) => <span>₦{row.original.base_price.toLocaleString()}</span>,
  },
  {
    id: "qty",
    header: "QTY",
    cell: ({ row }) => (
      <span>
        {row.original.variants.reduce((sum, v) => sum + v.stock_quantity, 0)}
      </span>
    ),
  },
  {
    id: "actions",
    header: "Actions",
    cell: ({ row }) => (
      <Link href={`/products/edit/${row.original.id}`}>
        <Button variant="ghost" size="icon-sm">
          <Pencil className="size-4" />
        </Button>
      </Link>
    ),
  },
]

export default function ProductsPage() {
  const { data: products, isLoading: fetchingProducts } = useGetProducts()

  if (fetchingProducts) {
    return <div>Loading...</div>
  }

  if (!products) {
    return <div>No products found.</div>
  }

  return (
    <div className="w-full">
      <div className="mb-8 flex justify-between">
        <h2 className="font-bold">All Products</h2>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-3 rounded-md border border-[color-brand] bg-[#FBF2ED] px-3 shadow-md">
            <LucideSearch size={14} />
            <Input
              className="rounded-0 border-0 p-0"
              placeholder="Search inventory..."
            />
          </div>
          <Button className="h-8 w-8 rounded-full" variant="ghost">
            <LucideBell size={14} />
          </Button>
          <Link href="">
            <Avatar>
              <AvatarImage
                src="https://github.com/shadcn.png"
                alt="admin-avatar"
              />
            </Avatar>
          </Link>
        </div>
      </div>
      <div className="mb-6 flex gap-6">
        <DashboardCard title="TOTAL ITEMS" value="100" subValue="+12%" />
        <DashboardCard
          title="LOW STOCK"
          color="brand-error"
          value="100"
          subValue="Items"
        />
        <DashboardCard
          title="DRAFTS"
          color="#625E56"
          value="100"
          subValue="Unpublished"
        />
      </div>
      <DataTable columns={columns} data={products ?? []} />
    </div>
  )
}
