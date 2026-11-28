import { z } from 'zod'
import { ApiError } from '../lib/apiError'
import { apiRequest } from '../lib/apiClient'
import {
  CreateShopPayloadSchema,
  PublicShopSchema,
  ShopSchema,
  UpdateShopPayloadSchema,
  type CreateShopPayload,
  type PublicShop,
  type Shop,
  type UpdateShopPayload,
} from '../schemas/merchant.schema'

/** `POST /merchants` : crée la boutique et promeut le compte en MERCHANT. */
export function createMerchant(payload: CreateShopPayload): Promise<Shop> {
  return apiRequest('/merchants', {
    method: 'POST',
    body: CreateShopPayloadSchema.parse(payload),
    schema: ShopSchema,
  })
}

/** `GET /merchants/me` : `null` si le compte n'a pas encore de boutique. */
export async function getMyMerchant(): Promise<Shop | null> {
  try {
    return await apiRequest('/merchants/me', { schema: ShopSchema })
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null
    throw error
  }
}

/** `PATCH /merchants/me` : met à jour la boutique du compte connecté. */
export function updateMyMerchant(payload: UpdateShopPayload): Promise<Shop> {
  return apiRequest('/merchants/me', {
    method: 'PATCH',
    body: UpdateShopPayloadSchema.parse(payload),
    schema: ShopSchema,
  })
}

/** `GET /merchants/:id` : profil public d'une boutique. */
export async function getMerchantById(id: string): Promise<PublicShop> {
  const parsedId = z.uuid().safeParse(id)
  if (!parsedId.success) throw new ApiError(404, 'Boutique introuvable.')
  return apiRequest(`/merchants/${encodeURIComponent(parsedId.data)}`, {
    schema: PublicShopSchema,
  })
}
