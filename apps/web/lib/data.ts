"use client"

import {
  LucideBox,
  LucideLayoutDashboard,
  LucideShoppingBag,
  LucideUserCircle2,
} from "lucide-react"
import { SidebarItem } from "./types"

export const SidebarData: Array<SidebarItem> = [
  {
    id: 1,
    title: "Dashboard",
    icon: LucideLayoutDashboard,
    href: "/dashboard",
    sub: [],
  },
  {
    id: 2,
    title: "Products",
    icon: LucideBox,
    href: null,
    sub: [
      {
        id: 2.1,
        title: "All Products",
        icon: null,
        href: "/dashboard/products",
      },
      {
        id: 2.2,
        title: "Add Product",
        icon: null,
        href: "/dashboard/products/add",
      },
      {
        id: 2.3,
        title: "Categories",
        icon: null,
        href: "/dashboard/products/categories",
      },
    ],
  },
  {
    id: 3,
    title: "Orders",
    icon: LucideShoppingBag,
    href: null,
    sub: [],
  },
  {
    id: 4,
    title: "Account",
    icon: LucideUserCircle2,
    href: null,
    sub: [],
  },
]

export const ProductDashboardData = [
  {
    id: 1,
    title: "TOTAL LISTINGS",
    value: "124",
    subValue: "+12%",
  },
  {
    id: 2,
    title: "LOW STOCK",
    value: "8",
    subValue: "items",
  },
  {
    id: 3,
    title: "DRAFT ITEMS",
    value: "14",
    subValue: "",
  }
]
