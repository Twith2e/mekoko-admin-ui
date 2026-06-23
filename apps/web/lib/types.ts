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

export type ProductResponse = {
  status: string
  message: string
  data: Array<Product>
}

export type Product = {
  id: string
  name: string
  description: string
  base_price: number
  discount_percentage: number
  slug: string
  variants: Array<Variant>
}

export type Variant = {
  id: string
  color: string
  size: string
  image_url: string
  stock_quantity: number
}

export type LoginResponse = {
  status: string
  message: string
  data: {
    access_token: string
  }
}

export type RefreshAccessTokenResponse = {
  status: string
  message: string
  data: {
    access_token: string
  }
}
