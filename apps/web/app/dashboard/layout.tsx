"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { AppSidebar } from "@/components/app-sidebar"
import { Topbar } from "@/components/topbar"
import { BrandMark } from "@/components/brand"
import { useAuth } from "@/lib/auth-context"
import { SidebarInset, SidebarProvider } from "@workspace/ui/components/sidebar"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const { accessToken, isReady } = useAuth()

  useEffect(() => {
    if (isReady && !accessToken) router.replace("/")
  }, [isReady, accessToken, router])

  if (!isReady || !accessToken) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-4">
        <BrandMark priority className="size-14 animate-pulse" />
        <p className="text-sm text-muted-foreground">Gathering the yarn…</p>
      </div>
    )
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="min-w-0 bg-background">
        <Topbar />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 md:px-8 md:py-10">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
