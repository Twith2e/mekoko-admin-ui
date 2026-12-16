import {
  LucideClipboardList,
  LucideLayoutDashboard,
  LucidePackage,
  LucidePlusCircle,
  LucideUserCircle2,
  LucideUsers,
} from "lucide-react"

export type NavItem = {
  title: string
  href: string
  icon: typeof LucidePackage
  /** Match the href exactly instead of as a prefix. */
  exact?: boolean
}

export const NAV_SECTIONS: Array<{ label: string; items: NavItem[] }> = [
  {
    label: "Shop",
    items: [
      { title: "Overview", href: "/dashboard", icon: LucideLayoutDashboard, exact: true },
      { title: "Orders", href: "/dashboard/orders", icon: LucideClipboardList },
      { title: "Products", href: "/dashboard/products", icon: LucidePackage, exact: true },
      { title: "Add product", href: "/dashboard/products/add", icon: LucidePlusCircle },
    ],
  },
  {
    label: "People",
    items: [
      { title: "Waitlist", href: "/dashboard/waitlist", icon: LucideUsers },
      { title: "Account", href: "/dashboard/account", icon: LucideUserCircle2 },
    ],
  },
]
