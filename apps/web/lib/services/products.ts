"use client"

import { api } from "../api"
import { Product } from "../types"

export async function getProducts() {
  const response = await api.get("/products")
  return response.data.data as Product[]
}

export async function createProduct(formData: FormData) {
  const response = await api.post("/products/add", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  })
  return response.data
}
