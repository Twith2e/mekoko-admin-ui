"use client"

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react"
import { api } from "./api"
import { RefreshAccessTokenResponse } from "./types"

type AuthContextType = {
  accessToken: string | null
  isReady: boolean
  logout: () => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [accessToken, setAccessToken] = useState<string | null>(null)
  const [isReady, setIsReady] = useState(false)

  const refresh = useCallback(async () => {
    try {
      const response =
        await api.post<RefreshAccessTokenResponse>("/auth/refresh")
      setAccessToken(response.data.data.access_token)
    } catch (error) {
      console.error(error)
    } finally {
      setIsReady(true)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout")
      setAccessToken(null)
    } catch (error) {
      console.error(error)
    }
  }, [])

  return (
    <AuthContext.Provider value={{ accessToken, isReady, logout }}>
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
