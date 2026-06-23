import axios from "axios"

const isDev = process.env.NODE_ENV === "development"

// Module-level token — updated by AuthProvider, read by interceptors
let _accessToken: string | null = isDev
  ? typeof window !== "undefined"
    ? localStorage.getItem("mekoko_admin_token")
    : null
  : null

export function setAccessToken(token: string | null) {
  _accessToken = token
  if (isDev) {
    if (token) {
      localStorage.setItem("mekoko_admin_token", token)
    } else {
      localStorage.removeItem("mekoko_admin_token")
    }
  }
}

export function clearAccessToken() {
  _accessToken = null
  if (isDev) {
    localStorage.removeItem("mekoko_admin_token")
  }
}

export const api = axios.create({
  baseURL: "/api/v1/admin",
  withCredentials: true,
})

// Inject the current access token on every request
api.interceptors.request.use((config) => {
  if (_accessToken) {
    config.headers.Authorization = `Bearer ${_accessToken}`
  }
  return config
})

// On 401, try to refresh and retry once
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (
      error.response?.status === 401 &&
      error.response?.data?.code === "UNAUTHORIZED" &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true

      try {
        const { data } = await axios.post(
          "/api/v1/admin/auth/refresh",
          {},
          { withCredentials: true }
        )
        setAccessToken(data.token)
        originalRequest.headers.Authorization = `Bearer ${data.token}`
        return api(originalRequest) // ← retry the original request
      } catch {
        clearAccessToken()
        window.location.href = "/login"
        return Promise.reject(error)
      }
    }

    return Promise.reject(error)
  }
)
