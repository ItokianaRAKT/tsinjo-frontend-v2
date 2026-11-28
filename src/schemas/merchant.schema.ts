import { z } from 'zod'

/** Boutique telle que renvoyée par l'API (entité Prisma `Merchant`). */
export const ShopSchema = z.strictObject({
  id: z.uuid(),
  ownerId: z.uuid(),
  businessName: z.string().min(2).max(100),
  description: z.string().nullable(),
  address: z.string().min(1).max(255),
  quartier: z.string().min(1).max(100),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  isVerified: z.boolean(),
  averageRating: z.number(),
  reviewCount: z.number().int(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
})
export type Shop = z.infer<typeof ShopSchema>

/** Profil public d'une boutique (`GET /merchants/:id`), sans `ownerId`. */
export const PublicShopSchema = ShopSchema.omit({ ownerId: true })
export type PublicShop = z.infer<typeof PublicShopSchema>

/** Corps de `POST /merchants` et `PATCH /merchants/me`. */
export const CreateShopPayloadSchema = z.strictObject({
  businessName: z.string().trim().min(2, '2 caractères minimum.').max(100),
  description: z.string().trim().max(1000).optional(),
  address: z.string().trim().min(1, 'Adresse requise.').max(255),
  quartier: z.string().trim().min(1, 'Quartier requis.').max(100),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
})
export type CreateShopPayload = z.infer<typeof CreateShopPayloadSchema>

export const UpdateShopPayloadSchema = CreateShopPayloadSchema.partial()
export type UpdateShopPayload = z.infer<typeof UpdateShopPayloadSchema>
