"use client"

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  cancelOrder,
  getOrder,
  getOrders,
  retryRefund,
  updateDeliveryStatus,
} from "../services/orders"
import type { DeliveryStatus, OrderFilters } from "../types"

export const useGetOrders = (filters: OrderFilters) =>
  useQuery({
    queryKey: ["orders", filters],
    queryFn: () => getOrders(filters),
    placeholderData: keepPreviousData,
  })

export const useGetOrder = (id: string) =>
  useQuery({
    queryKey: ["order", id],
    queryFn: () => getOrder(id),
    enabled: Boolean(id),
  })

function useInvalidateOrder(id: string) {
  const queryClient = useQueryClient()
  return () => {
    queryClient.invalidateQueries({ queryKey: ["order", id] })
    queryClient.invalidateQueries({ queryKey: ["orders"] })
    queryClient.invalidateQueries({ queryKey: ["report"] })
  }
}

export const useUpdateDeliveryStatus = (id: string) => {
  const invalidate = useInvalidateOrder(id)
  return useMutation({
    mutationFn: (status: Exclude<DeliveryStatus, "cancelled">) =>
      updateDeliveryStatus(id, status),
    onSuccess: invalidate,
  })
}

export const useCancelOrder = (id: string) => {
  const invalidate = useInvalidateOrder(id)
  return useMutation({
    mutationFn: (reason: string) => cancelOrder(id, reason),
    onSuccess: invalidate,
  })
}

export const useRetryRefund = (id: string) => {
  const invalidate = useInvalidateOrder(id)
  return useMutation({
    mutationFn: () => retryRefund(id),
    onSuccess: invalidate,
  })
}
