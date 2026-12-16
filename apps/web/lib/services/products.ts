import { api } from "../api"
import type {
  AddProductRequest,
  ApiResponse,
  NewVariant,
  Paginated,
  Product,
  UpdateProductRequest,
  UpdateVariantRequest,
} from "../types"

export async function getProducts(page = 1, limit = 20): Promise<Paginated<Product>> {
  const { data } = await api.get<ApiResponse<Product[]>>("/admin/products", {
    params: { page, limit },
  })
  return {
    items: data.data ?? [],
    page: data.page ?? page,
    limit: data.limit ?? limit,
    total: data.total ?? data.data?.length ?? 0,
  }
}

export async function getProduct(id: string) {
  const { data } = await api.get<ApiResponse<Product>>(`/admin/products/${id}`)
  return data.data
}

/** One image per variant, in variant order. */
export async function createProduct(body: AddProductRequest, images: File[]) {
  const form = new FormData()
  form.append("data", JSON.stringify(body))
  images.forEach((file) => form.append("images", file))
  const { data } = await api.post<ApiResponse<unknown>>("/admin/products/add", form)
  return data
}

export async function updateProduct(id: string, body: UpdateProductRequest) {
  const { data } = await api.patch<ApiResponse<Product>>(`/admin/products/${id}`, body)
  return data.data
}

export async function archiveProduct(id: string) {
  const { data } = await api.delete<ApiResponse<unknown>>(`/admin/products/${id}`)
  return data
}

export async function addVariant(productId: string, body: NewVariant, image?: File) {
  let payload: NewVariant | FormData = body
  if (image) {
    payload = new FormData()
    payload.append("data", JSON.stringify(body))
    payload.append("image", image)
  }
  const { data } = await api.post<ApiResponse<Product>>(
    `/admin/products/${productId}/variants`,
    payload
  )
  return data.data
}

export async function updateVariant(
  productId: string,
  variantId: string,
  body: UpdateVariantRequest,
  image?: File
) {
  let payload: UpdateVariantRequest | FormData = body
  if (image) {
    payload = new FormData()
    payload.append("data", JSON.stringify(body))
    payload.append("image", image)
  }
  const { data } = await api.patch<ApiResponse<Product>>(
    `/admin/products/${productId}/variants/${variantId}`,
    payload
  )
  return data.data
}
