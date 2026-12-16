"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import { SidebarTrigger } from "@workspace/ui/components/sidebar"
import { Separator } from "@workspace/ui/components/separator"
import { Button } from "@workspace/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { LucideLogOut, LucideMoon, LucidePlus, LucideSun, LucideUserCircle2 } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { useProfile } from "@/lib/hooks/useAccount"
import { initials } from "@/lib/format"
import { Breadcrumbs } from "./breadcrumbs"

export function Topbar() {
  const router = useRouter()
  const { logout } = useAuth()
  const { data: profile } = useProfile()
  const { resolvedTheme, setTheme } = useTheme()

  const handleLogout = async () => {
    await logout()
    router.replace("/")
  }

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background/85 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/70 md:px-6">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mx-1 h-5" />
      <Breadcrumbs />

      <div className="ml-auto flex items-center gap-1.5">
        <Button
          size="sm"
          className="hidden sm:inline-flex"
          render={<Link href="/dashboard/products/add" />}
        >
          <LucidePlus /> New product
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Toggle theme"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        >
          <LucideSun className="hidden dark:block" />
          <LucideMoon className="dark:hidden" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                aria-label="Account menu"
                className="flex size-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground ring-2 ring-background outline-none focus-visible:ring-ring"
              />
            }
          >
            {initials(profile?.name)}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="grid">
                <span className="truncate font-medium text-foreground">
                  {profile?.name ?? "Admin"}
                </span>
                <span className="truncate text-xs font-normal">{profile?.email}</span>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push("/dashboard/account")}>
              <LucideUserCircle2 /> Account
            </DropdownMenuItem>
            <DropdownMenuItem variant="destructive" onClick={handleLogout}>
              <LucideLogOut /> Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}

