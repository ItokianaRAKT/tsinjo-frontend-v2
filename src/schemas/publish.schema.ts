import { z } from 'zod'
import { FoodCategorySchema } from './offer.schema.ts'

/** URLs renvoyées par l'upload : absolues ou relatives à `/uploads/offers/`. */
export const UploadedImageUrlSchema = z.union([
  z.string().regex(/^https?:\/\/\S+$/, 'URL d’image invalide.'),
  z.string().regex(/^\/uploads\/offers\/[^\s]+\.(jpg|png|webp)$/, 'URL d’image invalide.'),
])

export const UploadOfferImagesResponseSchema = z.strictObject({
  urls: z.array(UploadedImageUrlSchema).min(1).max(5),
})
export type UploadOfferImagesResponse = z.infer<typeof UploadOfferImagesResponseSchema>

/** `datetime-local` → ISO : la date est vérifiée avant la conversion. */
const DateTimeSchema = z
  .string()
  .min(1, 'Date et heure requises.')
  .refine((value) => !Number.isNaN(new Date(value).getTime()), 'Date ou heure invalide.')
  .transform((value) => new Date(value).toISOString())

/** Champs saisis, validés puis convertis avant l'envoi des photos. */
export const PublishOfferFieldsSchema = z
  .strictObject({
    title: z.string().trim().min(3, '3 caractères minimum.').max(120),
    description: z.string().trim().max(2000),
    category: FoodCategorySchema,
    price: z.coerce.number().int().min(0, 'Le prix peut être 0 pour un don.'),
    originalPrice: z
      .union([z.literal(''), z.coerce.number().int().min(0)])
      .transform((value) => (value === '' ? undefined : value))
      .optional(),
    quantityAvailable: z.coerce.number().int().min(1, 'Au moins 1.'),
    address: z.string().trim().min(1, 'Adresse requise.').max(255),
    quartier: z.string().trim().max(100),
    latitude: z.coerce.number().min(-90).max(90),
    longitude: z.coerce.number().min(-180).max(180),
    expirationDate: DateTimeSchema,
    pickupDeadline: DateTimeSchema,
  })
  .refine(
    (value) => new Date(value.pickupDeadline) < new Date(value.expirationDate),
    {
      message: 'La date limite de retrait doit être strictement antérieure à la DLC.',
      path: ['pickupDeadline'],
    },
  )
  .refine((value) => new Date(value.pickupDeadline) > new Date(), {
    message: 'La date limite de retrait doit être dans le futur.',
    path: ['pickupDeadline'],
  })
  .refine(
    (value) => value.originalPrice === undefined || value.originalPrice >= value.price,
    {
      message: 'Le prix initial doit être supérieur ou égal au prix proposé.',
      path: ['originalPrice'],
    },
  )
export type PublishOfferFields = z.infer<typeof PublishOfferFieldsSchema>

/** Corps accepté par `POST /offers` (les images sont ajoutées après upload). */
export const PublishOfferPayloadSchema = z.strictObject({
  title: z.string().min(3).max(120),
  description: z.string().max(2000).optional(),
  category: FoodCategorySchema,
  images: z
    .array(z.object({ url: UploadedImageUrlSchema, isMain: z.boolean() }))
    .min(1)
    .max(5),
  price: z.number().int().min(0),
  originalPrice: z.number().int().min(0).optional(),
  quantityAvailable: z.number().int().min(1),
  address: z.string().min(1).max(255),
  quartier: z.string().max(100).optional(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  expirationDate: z.iso.datetime(),
  pickupDeadline: z.iso.datetime(),
})
export type PublishOfferPayload = z.infer<typeof PublishOfferPayloadSchema>

/** Confirmation minimale de `POST /offers` (la réponse contient plus de champs). */
export const CreatedOfferSchema = z.object({
  id: z.uuid(),
  title: z.string(),
})
