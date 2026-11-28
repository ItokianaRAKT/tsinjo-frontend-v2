import { z } from 'zod'

/** Catégories alimentaires exposées par le backend NestJS. */
export const FOOD_CATEGORY_VALUES = [
  'BOULANGERIE',
  'PLATS_CUISINES',
  'FRUITS_ET_LEGUMES',
  'PRODUITS_LAITIERS',
  'VIANDES_ET_POISSONS',
  'EPICERIE_SECHE',
  'CONSERVES',
  'BOISSONS',
  'PANIER_SURPRISE',
  'AUTRES',
] as const
export const FoodCategorySchema = z.enum(FOOD_CATEGORY_VALUES)
export type FoodCategory = z.infer<typeof FoodCategorySchema>

export const FOOD_CATEGORY_LABELS: Record<FoodCategory, string> = {
  BOULANGERIE: 'Boulangerie',
  PLATS_CUISINES: 'Plats cuisinés',
  FRUITS_ET_LEGUMES: 'Fruits et légumes',
  PRODUITS_LAITIERS: 'Produits laitiers',
  VIANDES_ET_POISSONS: 'Viandes et poissons',
  EPICERIE_SECHE: 'Épicerie sèche',
  CONSERVES: 'Conserves',
  BOISSONS: 'Boissons',
  PANIER_SURPRISE: 'Panier surprise',
  AUTRES: 'Autres',
}

const API_ORIGIN = (import.meta.env?.VITE_API_URL ?? 'http://localhost:3000/api/v1')
  .replace(/\/api\/v1\/?$/, '')

/** Les uploads sont servis par le backend : on préfixe leur origine. */
export function resolveImageUrl(url: string): string {
  return url.startsWith('/uploads/') ? `${API_ORIGIN}${url}` : url
}

export const OfferImageSchema = z
  .strictObject({
    id: z.string(),
    url: z.string(),
    isMain: z.boolean(),
  })
  .transform((image) => ({ ...image, url: resolveImageUrl(image.url) }))
export type OfferImage = z.infer<typeof OfferImageSchema>

export const OfferCreatorSchema = z.strictObject({
  id: z.string(),
  fullName: z.string(),
  creatorCancellationCount: z.number().int(),
})
export type OfferCreator = z.infer<typeof OfferCreatorSchema>

export const OfferMerchantSchema = z.strictObject({
  id: z.string(),
  businessName: z.string(),
  averageRating: z.number(),
  reviewCount: z.number().int(),
  isVerified: z.boolean(),
})
export type OfferMerchant = z.infer<typeof OfferMerchantSchema>

export const OfferStatusSchema = z.enum(['ACTIVE', 'SOLD_OUT', 'EXPIRED', 'SUSPENDED'])

/** Offre telle que renvoyée par `GET /offers` et `GET /offers/:id`. */
export const OfferSchema = z.strictObject({
  id: z.string(),
  creatorId: z.string(),
  merchantId: z.string().nullable(),
  title: z.string(),
  description: z.string().nullable(),
  category: FoodCategorySchema,
  originalPrice: z.number().int().nullable(),
  price: z.number().int(),
  quantityAvailable: z.number().int(),
  address: z.string(),
  quartier: z.string().nullable(),
  latitude: z.number(),
  longitude: z.number(),
  expirationDate: z.iso.datetime(),
  pickupDeadline: z.iso.datetime(),
  status: OfferStatusSchema,
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  images: z.array(OfferImageSchema),
  creator: OfferCreatorSchema,
  merchant: OfferMerchantSchema.nullable(),
  discountPercentage: z.number().nullable(),
  distanceKm: z.number().optional(),
})
export type Offer = z.infer<typeof OfferSchema>

export const OfferSortSchema = z.enum(['default', 'distance', 'dlc'])
export type OfferSort = z.infer<typeof OfferSortSchema>

/** Paramètres acceptés par `GET /offers`. */
export const ListOffersParamsSchema = z.strictObject({
  category: FoodCategorySchema.optional(),
  quartier: z.string().optional(),
  q: z.string().optional(),
  onlyFree: z.boolean().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  maxDistanceKm: z.number().optional(),
  sortBy: OfferSortSchema.optional(),
  page: z.number().int().min(1).optional(),
  limit: z.number().int().min(1).max(100).optional(),
})
export type ListOffersParams = z.infer<typeof ListOffersParamsSchema>

/** Photo principale d'une offre (`isMain` prioritaire, sinon la première). */
export function mainImageOf(offer: Offer): OfferImage | null {
  return offer.images.find((image) => image.isMain) ?? offer.images[0] ?? null
}
