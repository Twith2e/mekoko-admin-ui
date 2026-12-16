"use client"

import { useMutation, useQuery } from "@tanstack/react-query"
import {
  changePassword,
  getProfile,
  getSalesReport,
  getWaitlist,
  getWaitlistCount,
  registerAdmin,
} from "../services/account"
import type { ChangePasswordRequest, RegisterAdminRequest } from "../types"

export const useProfile = () =>
  useQuery({ queryKey: ["profile"], queryFn: getProfile, staleTime: 5 * 60_000 })

export const useSalesReport = (params: {
  from: string
  to: string
  low_stock_threshold?: number
  top_products?: number
}) =>
  useQuery({
    queryKey: ["report", params],
    queryFn: () => getSalesReport(params),
  })

export const useWaitlist = () => useQuery({ queryKey: ["waitlist"], queryFn: getWaitlist })

export const useWaitlistCount = () =>
  useQuery({ queryKey: ["waitlist", "count"], queryFn: getWaitlistCount })

export const useChangePassword = () =>
  useMutation({ mutationFn: (body: ChangePasswordRequest) => changePassword(body) })

export const useRegisterAdmin = () =>
  useMutation({ mutationFn: (body: RegisterAdminRequest) => registerAdmin(body) })
