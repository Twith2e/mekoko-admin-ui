import { api } from "../api"
import type {
  ApiResponse,
  ChangePasswordRequest,
  LoginResponse,
  Profile,
  RegisterAdminRequest,
  SalesReport,
  WaitlistEntry,
} from "../types"

export async function login(email: string, password: string) {
  const { data } = await api.post<LoginResponse>("/auth/login", { email, password })
  return data.data.access_token
}

export async function logout() {
  await api.post("/auth/logout")
}

export async function getProfile() {
  const { data } = await api.get<ApiResponse<Profile>>("/profile/me")
  return data.data
}

export async function changePassword(body: ChangePasswordRequest) {
  const { data } = await api.patch<ApiResponse<unknown>>("/auth/password/change", body)
  return data
}

export async function registerAdmin(body: RegisterAdminRequest) {
  const { data } = await api.post<ApiResponse<unknown>>("/admin/auth/register", body)
  return data
}

export async function getSalesReport(params: {
  from: string
  to: string
  low_stock_threshold?: number
  top_products?: number
}) {
  const { data } = await api.get<ApiResponse<SalesReport>>("/admin/reports/sales", {
    params,
  })
  return data.data
}

export async function getWaitlist() {
  const { data } = await api.get<ApiResponse<WaitlistEntry[]>>("/waitlist/entries")
  return data.data ?? []
}

export async function getWaitlistCount() {
  const { data } = await api.get<ApiResponse<number | { count: number }>>("/waitlist/count")
  return typeof data.data === "number" ? data.data : (data.data?.count ?? 0)
}
