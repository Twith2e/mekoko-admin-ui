"use client"

import { SidebarData } from "@/lib/data"
import { SidebarItem } from "@/lib/types"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarSeparator,
} from "@workspace/ui/components/sidebar"
import { ChevronRight } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useState } from "react"

export const AppSidebar = () => {
  const [openItems, setOpenItems] = useState<Set<number>>(new Set())

  const toggleItem = (id: number) => {
    setOpenItems((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }
  return (
    <Sidebar className="shadow-md" collapsible="icon">
      <SidebarHeader className="">
        <Image alt="logo" src="/logo.png" width={100} height={100} />
        <p className="font-jakarta margin-0 border-0 group-data-[collapsible=icon]:hidden">
          Handmade Crochet
        </p>
      </SidebarHeader>
      <SidebarContent className="font-vietnam">
        <SidebarGroup>
          <SidebarMenu>
            {SidebarData.map((item: SidebarItem) => (
              <SidebarMenuItem className="mb-2" key={item.id}>
                {item.href ? (
                  <Link href={item.href}>
                    <SidebarMenuButton
                      onClick={() => item.sub.length > 0 && toggleItem(item.id)}
                      className={`${item.sub.length > 0 ? "cursor-pointer" : ""} py-5 font-bold`}
                    >
                      {item.icon && <item.icon />}
                      <span className="group-data-[collapsible=icon]:hidden">
                        {item.title}
                      </span>
                      {item.sub.length > 0 && (
                        <ChevronRight
                          className={`ml-auto size-4 transition-transform ${
                            openItems.has(item.id) ? "rotate-90" : ""
                          }`}
                        />
                      )}
                    </SidebarMenuButton>
                  </Link>
                ) : (
                  <SidebarMenuButton
                    onClick={() => item.sub.length > 0 && toggleItem(item.id)}
                    className={`${item.sub.length > 0 ? "cursor-pointer" : ""} py-5 font-bold`}
                  >
                    {item.icon && <item.icon />}
                    <span className="group-data-[collapsible=icon]:hidden">
                      {item.title}
                    </span>
                    {item.sub.length > 0 && (
                      <ChevronRight
                        className={`ml-auto size-4 transition-transform ${
                          openItems.has(item.id) ? "rotate-90" : ""
                        }`}
                      />
                    )}
                  </SidebarMenuButton>
                )}
                {/*<SidebarMenuAction className="peer-data-[active=true]/menu-button:opacity-100" />*/}
                {item.sub.length > 0 && openItems.has(item.id) && (
                  <SidebarMenuSub>
                    {item.sub.map((subItem) => (
                      <SidebarMenuItem key={subItem.id}>
                        {subItem.href && (
                          <Link href={subItem.href}>
                            <SidebarMenuButton>
                              <div className="flex items-center gap-5">
                                {subItem.icon && <subItem.icon />}
                                <span className="text-xs">{subItem.title}</span>
                              </div>
                            </SidebarMenuButton>
                          </Link>
                        )}
                        {!subItem.href && (
                          <SidebarMenuButton>
                            <div className="flex items-center gap-5">
                              {subItem.icon && <subItem.icon />}
                              <span className="text-xs">{subItem.title}</span>
                            </div>
                          </SidebarMenuButton>
                        )}
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenuSub>
                )}
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarSeparator className="max-w-full" />
      <SidebarFooter></SidebarFooter>
    </Sidebar>
  )
}
