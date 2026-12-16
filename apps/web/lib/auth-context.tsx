"use client"

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react"
import { useQueryClient } from "@tanstack/react-query"
import { clearAccessToken, getAccessToken, refreshAccessToken, setAccessToken } from "./api"
import * as account from "./services/account"

type AuthContextType = {
  accessToken: string | null
  isReady: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [accessToken, setToken] = useState<string | null>(null)
  const [isReady, setIsReady] = useState(false)

  // On load, swap the refresh cookie for an access token. In development a
  // token kept in localStorage is used if the refresh fails.
  useEffect(() => {
    let cancelled = false
    refreshAccessToken()
      .then((token) => !cancelled && setToken(token))
      .catch(() => !cancelled && setToken(getAccessToken()))
      .finally(() => !cancelled && setIsReady(true))
    return () => {
      cancelled = true
    }
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const token = await account.login(email, password)
    setAccessToken(token)
    setToken(token)
  }, [])

  const logout = useCallback(async () => {
    try {
      await account.logout()
    } catch {
      // The local session is cleared either way
    }
    clearAccessToken()
    setToken(null)
    queryClient.clear()
  }, [queryClient])

  return (
    <AuthContext.Provider value={{ accessToken, isReady, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === null) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
