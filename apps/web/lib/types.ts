import { LucideLayoutDashboard } from "lucide-react"

export type SidebarItem = {
  id: number
  title: string
  icon: typeof LucideLayoutDashboard | null
  href: string | null
  sub: Array<{
    id: number
    title: string
    icon: typeof LucideLayoutDashboard | null
    href: string | null
  }>
}
