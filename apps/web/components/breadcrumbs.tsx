"use client"

import { Fragment } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LucideChevronRight } from "lucide-react"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { useGetProduct } from "@/lib/hooks/useProducts"

type Crumb = { label: React.ReactNode; href?: string }

const SECTIONS: Record<string, string> = {
  orders: "Orders",
  products: "Products",
  waitlist: "Waitlist",
  account: "Account",
}

/** Product names come from the same query the page uses, so this adds no extra request. */
function ProductName({ id }: { id: string }) {
  const { data } = useGetProduct(id)
  return data ? <>{data.name}</> : <Skeleton className="inline-block h-4 w-28 align-middle" />
}

function crumbsFor(pathname: string): Crumb[] {
  const [, , section, child] = pathname.split("/") // "", "dashboard", section, child
  const crumbs: Crumb[] = [{ label: "Overview", href: "/dashboard" }]
  if (!section || !SECTIONS[section]) return crumbs

  crumbs.push({ label: SECTIONS[section], href: `/dashboard/${section}` })
  if (!child) return crumbs

  if (section === "products" && child === "add") crumbs.push({ label: "Add product" })
  else if (section === "products") crumbs.push({ label: <ProductName id={child} /> })
  else if (section === "orders") crumbs.push({ label: `#${child.slice(0, 8).toUpperCase()}` })
  return crumbs
}

export function Breadcrumbs() {
  const pathname = usePathname()
  const crumbs = crumbsFor(pathname)

  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex min-w-0 items-center gap-1 text-sm">
        {crumbs.map((crumb, i) => {
          const last = i === crumbs.length - 1
          return (
            <Fragment key={i}>
              {i > 0 && (
                <li
                  aria-hidden
                  className={`shrink-0 text-muted-foreground/60 ${i <= crumbs.length - 2 ? "hidden sm:block" : ""}`}
                >
                  <LucideChevronRight className="size-3.5" />
                </li>
              )}
              <li
                className={
                  last
                    ? "min-w-0 truncate font-medium text-foreground"
                    : // On small screens show only the parent and the current page
                      `shrink-0 ${i < crumbs.length - 2 ? "hidden sm:block" : ""}`
                }
              >
                {last || !crumb.href ? (
                  <span aria-current={last ? "page" : undefined}>{crumb.label}</span>
                ) : (
                  <Link
                    href={crumb.href}
                    className="rounded-md px-1 py-0.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  >
                    {crumb.label}
                  </Link>
                )}
              </li>
            </Fragment>
          )
        })}
      </ol>
    </nav>
  )
}
