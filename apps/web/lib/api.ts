import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios"

const isDev = process.env.NODE_ENV === "development"
const TOKEN_KEY = "mekoko_admin_token"

// Module-level token, kept in sync by AuthProvider and read by the interceptors.
// In development it is also persisted to localStorage for convenience.
let _accessToken: string | null =
  isDev && typeof window !== "undefined" ? localStorage.getItem(TOKEN_KEY) : null

export function getAccessToken() {
  return _accessToken
}

export function setAccessToken(token: string | null) {
  _accessToken = token
  if (isDev && typeof window !== "undefined") {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  }
}

export function clearAccessToken() {
  setAccessToken(null)
}

/** All requests go through the Next.js rewrite in next.config.ts. */
export const api = axios.create({
  baseURL: "/api/v1",
  withCredentials: true,
})

api.interceptors.request.use((config) => {
  if (_accessToken) {
    config.headers.Authorization = `Bearer ${_accessToken}`
  }
  return config
})

let refreshing: Promise<string> | null = null

/** Exchanges the refresh cookie for a new access token. Concurrent callers share one request. */
export function refreshAccessToken() {
  refreshing ??= axios
    .post<{ data: { access_token: string } }>(
      "/api/v1/auth/refresh",
      {},
      { withCredentials: true }
    )
    .then(({ data }) => {
      setAccessToken(data.data.access_token)
      return data.data.access_token
    })
    .finally(() => {
      refreshing = null
    })
  return refreshing
}

type RetryableConfig = InternalAxiosRequestConfig & { _retry?: boolean }

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetryableConfig | undefined
    const isAuthCall = original?.url?.startsWith("/auth/")

    if (error.response?.status === 401 && original && !original._retry && !isAuthCall) {
      original._retry = true
      try {
        const token = await refreshAccessToken()
        original.headers.Authorization = `Bearer ${token}`
        return api(original)
      } catch {
        clearAccessToken()
        if (typeof window !== "undefined" && window.location.pathname !== "/") {
          window.location.href = "/"
        }
      }
    }

    return Promise.reject(error)
  }
)

/** Pulls a readable message out of an API error envelope. */
export function errorMessage(error: unknown, fallback = "Something went wrong") {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { error?: { message?: string }; message?: string }
      | undefined
    return data?.error?.message ?? data?.message ?? error.message ?? fallback
  }
  if (error instanceof Error) return error.message
  return fallback
}
