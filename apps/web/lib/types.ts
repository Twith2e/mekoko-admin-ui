/** Standard success envelope. List endpoints also carry page, limit and total. */
export type ApiResponse<T> = {
  status: string
  message?: string
  data: T
  page?: number
  limit?: number
  total?: number
}

export type Paginated<T> = {
  items: T[]
  page: number
  limit: number
  total: number
}

// ---------- Auth & profile ----------

export type LoginResponse = ApiResponse<{ access_token: string }>

export type Profile = {
  id: string
  name: string
  email: string
  date_joined: string
}

export type RegisterAdminRequest = {
  first_name: string
  last_name: string
  email: string
  password: string
  confirm_password: string
}

export type ChangePasswordRequest = {
  current_password: string
  new_password: string
  confirm_new_password: string
}

// ---------- Products (prices in naira) ----------

export type Variant = {
  id: string
  color: string
  size: string
  image_url: string
  stock_quantity: number
  is_active: boolean
}

export type Product = {
  id: string
  name: string
  description: string
  base_price: number
  discount_percentage: number
  slug: string
  is_active: boolean
  variants: Variant[]
}

export type NewVariant = {
  color: string
  size: string
  stock_quantity: number
  image_url?: string
}

export type AddProductRequest = {
  name: string
  description: string
  base_price: number
  discount_percentage: number
  variants: NewVariant[]
}

export type UpdateProductRequest = Partial<{
  name: string
  description: string
  base_price: number
  discount_percentage: number
  is_active: boolean
}>

export type UpdateVariantRequest = Partial<{
  color: string
  size: string
  image_url: string
  is_active: boolean
  stock_delta: number
}>

// ---------- Orders (amounts in kobo) ----------

export type DeliveryStatus =
  | "stitching"
  | "yarn_ready"
  | "in_transit"
  | "delivered"
  | "cancelled"
  | "tangled"

export type PaymentStatus = "pending" | "failed" | "success"

export type OrderSummary = {
  order_id: string
  ordered_at: string
  customer_name: string
  customer_email: string
  recipient_name: string
  phone: string
  city: string
  state: string
  currency: string
  item_count: number
  total_amount: number
  delivery_status: DeliveryStatus
  payment_status: PaymentStatus
}

export type OrderItem = {
  item_id: string
  product_id: string
  product_name: string
  variant_id: string
  color: string
  size: string
  image_url: string
  quantity: number
  unit_price: number
  total_price: number
}

export type OrderPayment = {
  reference: string
  amount: number
  currency: string
  status: string
  created_at: string
  paid_at?: string
}

export type OrderRefund = {
  refund_id: string
  payment_reference: string
  amount: number
  currency: string
  status: string
  reason?: string
  last_error?: string
  created_at: string
  processed_at?: string
}

export type OrderDetail = OrderSummary & {
  first_address: string
  second_address?: string
  postal_code?: string
  country: string
  subtotal: number
  delivery_fee: number
  discount_amount: number
  delivered_at?: string
  cancelled_at?: string
  cancel_reason?: string
  items: OrderItem[]
  payments: OrderPayment[]
  refunds: OrderRefund[]
}

export type OrderFilters = {
  page?: number
  limit?: number
  search?: string
  delivery_status?: DeliveryStatus | ""
  payment_status?: PaymentStatus | ""
  from?: string
  to?: string
}

// ---------- Reports (amounts in kobo) ----------

export type SalesReport = {
  from: string
  to: string
  totals: {
    revenue: number
    product_revenue: number
    delivery_fees: number
    discounts: number
    paid_orders: number
    units_sold: number
    average_order_value: number
  }
  daily: Array<{ date: string; orders: number; revenue: number }>
  top_products: Array<{
    product_id: string
    name: string
    units_sold: number
    revenue: number
  }>
  low_stock: Array<{
    product_id: string
    product_name: string
    variant_id: string
    color: string
    size: string
    stock_quantity: number
  }>
  fulfilment: Partial<Record<DeliveryStatus, number>>
}

// ---------- Waitlist ----------

export type WaitlistEntry = {
  email: string
  date: string
}
