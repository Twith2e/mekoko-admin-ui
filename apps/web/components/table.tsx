"use client"

import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { cn } from "@workspace/ui/lib/utils"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { Button } from "@workspace/ui/components/button"
import { LucideChevronLeft, LucideChevronRight } from "lucide-react"

type ColumnMeta = { className?: string }

interface DataTableProps<TData> {
  columns: ColumnDef<TData>[]
  data: TData[]
  loading?: boolean
  onRowClick?: (row: TData) => void
  empty?: React.ReactNode
}

export function DataTable<TData>({
  columns,
  data,
  loading,
  onRowClick,
  empty,
}: DataTableProps<TData>) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  })

  const rows = table.getRowModel().rows

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id} className="border-b">
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  className={cn(
                    "h-11 px-4 text-left text-[0.7rem] font-semibold tracking-[0.1em] whitespace-nowrap text-muted-foreground uppercase first:pl-5 last:pr-5 md:first:pl-6 md:last:pr-6",
                    (header.column.columnDef.meta as ColumnMeta | undefined)?.className
                  )}
                >
                  {header.isPlaceholder
                    ? null
                    : flexRender(header.column.columnDef.header, header.getContext())}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {loading && rows.length === 0 ? (
            Array.from({ length: 6 }).map((_, i) => (
              <tr key={i} className="border-b last:border-0">
                {columns.map((_, j) => (
                  <td key={j} className="px-4 py-4 first:pl-5 md:first:pl-6">
                    <Skeleton className="h-5 w-full max-w-40" />
                  </td>
                ))}
              </tr>
            ))
          ) : rows.length ? (
            rows.map((row) => (
              <tr
                key={row.id}
                onClick={onRowClick ? () => onRowClick(row.original) : undefined}
                className={cn(
                  "border-b transition-colors last:border-0 hover:bg-accent/40",
                  onRowClick && "cursor-pointer",
                  loading && "opacity-60"
                )}
              >
                {row.getVisibleCells().map((cell) => (
                  <td
                    key={cell.id}
                    className={cn(
                      "px-4 py-3 align-middle first:pl-5 last:pr-5 md:first:pl-6 md:last:pr-6",
                      (cell.column.columnDef.meta as ColumnMeta | undefined)?.className
                    )}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={columns.length} className="p-5">
                {empty ?? (
                  <p className="py-10 text-center text-muted-foreground">Nothing here yet.</p>
                )}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

export function Pagination({
  page,
  limit,
  total,
  onPageChange,
  noun = "items",
}: {
  page: number
  limit: number
  total: number
  onPageChange: (page: number) => void
  noun?: string
}) {
  const pages = Math.max(1, Math.ceil(total / limit))
  const from = total === 0 ? 0 : (page - 1) * limit + 1
  const to = Math.min(page * limit, total)

  return (
    <div className="flex items-center justify-between gap-3 border-t px-5 py-3 text-sm text-muted-foreground md:px-6">
      <p>
        {total === 0 ? (
          `No ${noun}`
        ) : (
          <>
            <span className="font-medium text-foreground tabular-nums">
              {from}–{to}
            </span>{" "}
            of <span className="tabular-nums">{total}</span> {noun}
          </>
        )}
      </p>
      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="icon-sm"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <LucideChevronLeft />
        </Button>
        <span className="px-2 tabular-nums">
          {page} / {pages}
        </span>
        <Button
          variant="outline"
          size="icon-sm"
          aria-label="Next page"
          disabled={page >= pages}
          onClick={() => onPageChange(page + 1)}
        >
          <LucideChevronRight />
        </Button>
      </div>
    </div>
  )
}
