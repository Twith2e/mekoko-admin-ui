import { api } from "../api"
import type {
  ApiResponse,
  DeliveryStatus,
  OrderDetail,
  OrderFilters,
  OrderSummary,
  Paginated,
} from "../types"

export async function getOrders(filters: OrderFilters): Promise<Paginated<OrderSummary>> {
  // Drop empty filters so the API applies its defaults
  const params = Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value !== "" && value !== undefined)
  )
  const { data } = await api.get<ApiResponse<OrderSummary[]>>("/admin/orders", { params })
  return {
    items: data.data ?? [],
    page: data.page ?? filters.page ?? 1,
    limit: data.limit ?? filters.limit ?? 20,
    total: data.total ?? data.data?.length ?? 0,
  }
}

export async function getOrder(id: string) {
  const { data } = await api.get<ApiResponse<OrderDetail>>(`/admin/orders/${id}`)
  return data.data
}

export async function updateDeliveryStatus(
  id: string,
  delivery_status: Exclude<DeliveryStatus, "cancelled">
) {
  const { data } = await api.patch<ApiResponse<unknown>>(`/admin/orders/${id}/status`, {
    delivery_status,
  })
  return data
}

export async function cancelOrder(id: string, reason: string) {
  const { data } = await api.post<ApiResponse<unknown>>(`/admin/orders/${id}/cancel`, {
    reason,
  })
  return data
}

export async function retryRefund(id: string) {
  const { data } = await api.post<ApiResponse<unknown>>(`/admin/orders/${id}/refund/retry`)
  return data
}
