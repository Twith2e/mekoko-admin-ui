"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { BrandMark, BrandWordmark } from "./brand"
import { NAV_SECTIONS, type NavItem } from "@/lib/data"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@workspace/ui/components/sidebar"
import { LucideExternalLink } from "lucide-react"

function isActive(pathname: string, item: NavItem) {
  if (item.exact) return pathname === item.href
  return pathname === item.href || pathname.startsWith(`${item.href}/`)
}

/** Products also owns its edit pages (/dashboard/products/<id>) but not /add. */
function isProductsActive(pathname: string, item: NavItem) {
  return (
    item.href === "/dashboard/products" &&
    pathname.startsWith("/dashboard/products/") &&
    !pathname.startsWith("/dashboard/products/add")
  )
}

export function AppSidebar() {
  const pathname = usePathname()

  return (
    <Sidebar collapsible="icon" variant="sidebar">
      <SidebarHeader className="px-3 pt-5 pb-4 group-data-[collapsible=icon]:px-2">
        <Link href="/dashboard" className="flex items-center gap-3">
          {/* Collapsed rail only has room for the round mark; expanded shows the full logo */}
          <BrandMark priority className="hidden size-8 group-data-[collapsible=icon]:block" />
          <div className="grid gap-1 leading-tight group-data-[collapsible=icon]:hidden">
            <BrandWordmark className="h-8" />
            <span className="text-xs text-muted-foreground">Handmade crochet · Admin</span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        {NAV_SECTIONS.map((section) => (
          <SidebarGroup key={section.label}>
            <SidebarGroupLabel className="text-[0.7rem] tracking-[0.12em] uppercase">
              {section.label}
            </SidebarGroupLabel>
            <SidebarMenu className="gap-0.5">
              {section.items.map((item) => {
                const active = isActive(pathname, item) || isProductsActive(pathname, item)
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      isActive={active}
                      tooltip={item.title}
                      render={<Link href={item.href} />}
                      className="h-9 font-medium data-active:bg-sidebar-accent data-active:text-sidebar-primary data-active:font-semibold"
                    >
                      <item.icon />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="p-3 group-data-[collapsible=icon]:hidden">
        <div className="rounded-xl bg-secondary/70 p-3 text-xs text-secondary-foreground">
          <p className="font-heading text-sm font-semibold">Every piece, hand-made.</p>
          <p className="mt-1 text-muted-foreground">
            Keep stock honest — customers see it live.
          </p>
          <a
            href="https://mekoko.onrender.com/swagger/index.html"
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-flex items-center gap-1 font-medium text-primary hover:underline"
          >
            API docs <LucideExternalLink className="size-3" />
          </a>
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
