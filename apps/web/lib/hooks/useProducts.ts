"use client"

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  addVariant,
  archiveProduct,
  createProduct,
  getProduct,
  getProducts,
  updateProduct,
  updateVariant,
} from "../services/products"
import type {
  AddProductRequest,
  NewVariant,
  UpdateProductRequest,
  UpdateVariantRequest,
} from "../types"

export const useGetProducts = (page = 1, limit = 20) =>
  useQuery({
    queryKey: ["products", page, limit],
    queryFn: () => getProducts(page, limit),
    placeholderData: keepPreviousData,
  })

export const useGetProduct = (id: string) =>
  useQuery({
    queryKey: ["product", id],
    queryFn: () => getProduct(id),
    enabled: Boolean(id),
  })

function useInvalidateProducts() {
  const queryClient = useQueryClient()
  return (id?: string) => {
    queryClient.invalidateQueries({ queryKey: ["products"] })
    queryClient.invalidateQueries({ queryKey: ["report"] })
    if (id) queryClient.invalidateQueries({ queryKey: ["product", id] })
  }
}

export const useCreateProduct = () => {
  const invalidate = useInvalidateProducts()
  return useMutation({
    mutationFn: ({ body, images }: { body: AddProductRequest; images: File[] }) =>
      createProduct(body, images),
    onSuccess: () => invalidate(),
  })
}

export const useUpdateProduct = (id: string) => {
  const invalidate = useInvalidateProducts()
  return useMutation({
    mutationFn: (body: UpdateProductRequest) => updateProduct(id, body),
    onSuccess: () => invalidate(id),
  })
}

export const useArchiveProduct = () => {
  const invalidate = useInvalidateProducts()
  return useMutation({
    mutationFn: (id: string) => archiveProduct(id),
    onSuccess: (_data, id) => invalidate(id),
  })
}

export const useAddVariant = (productId: string) => {
  const invalidate = useInvalidateProducts()
  return useMutation({
    mutationFn: ({ body, image }: { body: NewVariant; image?: File }) =>
      addVariant(productId, body, image),
    onSuccess: () => invalidate(productId),
  })
}

export const useUpdateVariant = (productId: string) => {
  const invalidate = useInvalidateProducts()
  return useMutation({
    mutationFn: ({
      variantId,
      body,
      image,
    }: {
      variantId: string
      body: UpdateVariantRequest
      image?: File
    }) => updateVariant(productId, variantId, body, image),
    onSuccess: () => invalidate(productId),
  })
}
