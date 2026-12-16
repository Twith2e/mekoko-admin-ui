"use client"

import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { LucideKeyRound, LucideLoader2, LucideLogOut, LucideUserPlus } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { useAuth } from "@/lib/auth-context"
import { useChangePassword, useProfile, useRegisterAdmin } from "@/lib/hooks/useAccount"
import { errorMessage } from "@/lib/api"
import { formatDate, initials } from "@/lib/format"
import type { ChangePasswordRequest, RegisterAdminRequest } from "@/lib/types"
import { Card, CardHeader, Field, PageHeader, PasswordInput, inputClass } from "@/components/ui-kit"

export default function AccountPage() {
  const router = useRouter()
  const { logout } = useAuth()
  const { data: profile, isLoading } = useProfile()

  return (
    <>
      <PageHeader
        eyebrow="Settings"
        title="Account"
        description="Your details, password, and who else can manage the shop."
        actions={
          <Button
            variant="outline"
            onClick={async () => {
              await logout()
              router.replace("/")
            }}
          >
            <LucideLogOut /> Log out
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <Card className="h-fit p-6 text-center">
          {isLoading ? (
            <div className="grid justify-items-center gap-3">
              <Skeleton className="size-20 rounded-full" />
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-4 w-44" />
            </div>
          ) : (
            <>
              <span className="mx-auto flex size-20 items-center justify-center rounded-full bg-primary font-heading text-2xl font-semibold text-primary-foreground">
                {initials(profile?.name)}
              </span>
              <p className="mt-4 font-heading text-xl font-semibold">{profile?.name ?? "Admin"}</p>
              <p className="text-sm text-muted-foreground">{profile?.email}</p>
              <p className="mt-4 border-t pt-4 text-xs text-muted-foreground">
                Admin since {formatDate(profile?.date_joined)}
              </p>
            </>
          )}
        </Card>

        <div className="grid gap-6">
          <ChangePasswordCard />
          <InviteAdminCard />
        </div>
      </div>
    </>
  )
}

function ChangePasswordCard() {
  const change = useChangePassword()
  const {
    register,
    handleSubmit,
    reset,
    getValues,
    formState: { errors },
  } = useForm<ChangePasswordRequest>()

  return (
    <Card className="pb-6">
      <CardHeader
        title={
          <span className="flex items-center gap-2">
            <LucideKeyRound className="size-4 text-primary" /> Password
          </span>
        }
        description="Use at least 8 characters."
      />
      <form
        noValidate
        className="mt-5 grid gap-4 px-5 md:grid-cols-3 md:px-6"
        onSubmit={handleSubmit((form) =>
          change.mutate(form, {
            onSuccess: () => {
              toast.success("Password changed")
              reset()
            },
            onError: (err) => toast.error(errorMessage(err)),
          })
        )}
      >
        <Field label="Current password" error={errors.current_password?.message}>
          <PasswordInput
            autoComplete="current-password"
            className={inputClass}
            {...register("current_password", { required: "Required" })}
          />
        </Field>
        <Field label="New password" error={errors.new_password?.message}>
          <PasswordInput
            autoComplete="new-password"
            className={inputClass}
            {...register("new_password", {
              required: "Required",
              minLength: { value: 8, message: "At least 8 characters" },
            })}
          />
        </Field>
        <Field label="Confirm new password" error={errors.confirm_new_password?.message}>
          <PasswordInput
            autoComplete="new-password"
            className={inputClass}
            {...register("confirm_new_password", {
              required: "Required",
              validate: (v) => v === getValues("new_password") || "Passwords don't match",
            })}
          />
        </Field>
        <div className="md:col-span-3">
          <Button type="submit" disabled={change.isPending}>
            {change.isPending && <LucideLoader2 className="animate-spin" />}
            Update password
          </Button>
        </div>
      </form>
    </Card>
  )
}

function InviteAdminCard() {
  const registerAdmin = useRegisterAdmin()
  const {
    register,
    handleSubmit,
    reset,
    getValues,
    formState: { errors },
  } = useForm<RegisterAdminRequest>()

  return (
    <Card className="pb-6">
      <CardHeader
        title={
          <span className="flex items-center gap-2">
            <LucideUserPlus className="size-4 text-primary" /> Add an admin
          </span>
        }
        description="They'll have full access to orders, products and refunds."
      />
      <form
        noValidate
        className="mt-5 grid gap-4 px-5 md:grid-cols-2 md:px-6"
        onSubmit={handleSubmit((form) =>
          registerAdmin.mutate(form, {
            onSuccess: () => {
              toast.success(`${form.first_name} can now sign in`)
              reset()
            },
            onError: (err) => toast.error(errorMessage(err)),
          })
        )}
      >
        <Field label="First name" error={errors.first_name?.message}>
          <Input className={inputClass} {...register("first_name", { required: "Required" })} />
        </Field>
        <Field label="Last name" error={errors.last_name?.message}>
          <Input className={inputClass} {...register("last_name", { required: "Required" })} />
        </Field>
        <Field label="Email" error={errors.email?.message} className="md:col-span-2">
          <Input
            type="email"
            className={inputClass}
            {...register("email", {
              required: "Required",
              pattern: { value: /^\S+@\S+\.\S+$/, message: "Enter a valid email" },
            })}
          />
        </Field>
        <Field label="Temporary password" error={errors.password?.message}>
          <PasswordInput
            autoComplete="new-password"
            className={inputClass}
            {...register("password", {
              required: "Required",
              minLength: { value: 8, message: "At least 8 characters" },
            })}
          />
        </Field>
        <Field label="Confirm password" error={errors.confirm_password?.message}>
          <PasswordInput
            autoComplete="new-password"
            className={inputClass}
            {...register("confirm_password", {
              required: "Required",
              validate: (v) => v === getValues("password") || "Passwords don't match",
            })}
          />
        </Field>
        <div className="md:col-span-2">
          <Button type="submit" disabled={registerAdmin.isPending}>
            {registerAdmin.isPending && <LucideLoader2 className="animate-spin" />}
            Create admin
          </Button>
        </div>
      </form>
    </Card>
  )
}
