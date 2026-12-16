"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { useForm } from "react-hook-form"
import { useRouter } from "next/navigation"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { LucideLoader2 } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { errorMessage } from "@/lib/api"
import { Field, PasswordInput } from "@/components/ui-kit"

type LoginForm = {
  email: string
  password: string
}

export default function LoginPage() {
  const router = useRouter()
  const { login, accessToken, isReady } = useAuth()
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>()

  useEffect(() => {
    if (isReady && accessToken) router.replace("/dashboard")
  }, [isReady, accessToken, router])

  const onSubmit = async (form: LoginForm) => {
    setServerError(null)
    try {
      await login(form.email, form.password)
      router.push("/dashboard")
    } catch (error) {
      setServerError(errorMessage(error, "Invalid email or password"))
    }
  }

  return (
    <div className="grid min-h-svh lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden bg-primary text-primary-foreground lg:flex lg:flex-col lg:justify-between lg:p-12">
        <YarnPattern />
        <div className="relative flex items-center gap-3">
          <Image
            src="/logo.png"
            alt=""
            width={44}
            height={44}
            className="size-11 rounded-full bg-primary-foreground object-cover"
          />
          <span className="font-heading text-2xl font-semibold">Mekoko</span>
        </div>
        <div className="relative max-w-md">
          <p className="text-xs font-semibold tracking-[0.18em] text-primary-foreground/70 uppercase">
            Studio admin
          </p>
          <h1 className="mt-3 font-heading text-5xl leading-[1.05] font-semibold">
            Every bag starts with a single loop.
          </h1>
          <p className="mt-4 text-primary-foreground/80">
            Track orders from stitching to doorstep, keep stock honest, and see what
            customers love most.
          </p>
        </div>
        <p className="relative text-sm text-primary-foreground/60">
          © {new Date().getFullYear()} Mekoko · Handmade crochet
        </p>
      </aside>

      {/* Form */}
      <main className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <Image
              src="/logo.png"
              alt=""
              width={40}
              height={40}
              className="size-10 rounded-full object-cover"
            />
            <span className="font-heading text-xl font-semibold">Mekoko</span>
          </div>

          <h2 className="text-3xl font-semibold">Welcome back</h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Sign in to manage the shop.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 grid gap-5" noValidate>
            <Field label="Email" htmlFor="email" error={errors.email?.message}>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@mekoko.ng"
                className="h-11 bg-card"
                aria-invalid={Boolean(errors.email)}
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: "Enter a valid email address",
                  },
                })}
              />
            </Field>

            <Field label="Password" htmlFor="password" error={errors.password?.message}>
              <PasswordInput
                id="password"
                autoComplete="current-password"
                placeholder="••••••••"
                className="h-11"
                aria-invalid={Boolean(errors.password)}
                {...register("password", {
                  required: "Password is required",
                  minLength: { value: 6, message: "At least 6 characters" },
                })}
              />
            </Field>

            {serverError && (
              <p
                role="alert"
                className="rounded-lg bg-tone-danger-bg px-3 py-2.5 text-sm text-tone-danger"
              >
                {serverError}
              </p>
            )}

            <Button type="submit" className="h-11 w-full text-[0.95rem]" disabled={isSubmitting}>
              {isSubmitting && <LucideLoader2 className="animate-spin" />}
              {isSubmitting ? "Signing in…" : "Sign in"}
            </Button>
          </form>
        </div>
      </main>
    </div>
  )
}

/** Decorative crochet-like rings for the brand panel. */
function YarnPattern() {
  return (
    <svg
      aria-hidden
      className="absolute -right-32 -bottom-40 size-[640px] text-primary-foreground/10"
      viewBox="0 0 200 200"
      fill="none"
    >
      {Array.from({ length: 9 }).map((_, i) => (
        <circle
          key={i}
          cx="100"
          cy="100"
          r={14 + i * 10}
          stroke="currentColor"
          strokeWidth="2.2"
          strokeDasharray="5 4"
          strokeLinecap="round"
        />
      ))}
    </svg>
  )
}
