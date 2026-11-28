import { z } from 'zod'
import { FoodCategorySchema } from './offer.schema.ts'

export const ReservationStatusSchema = z.enum([
  'PENDING',
  'COMPLETED',
  'NO_SHOW',
  'CANCELLED_BY_BUYER',
  'CANCELLED_BY_CREATOR',
])
export type ReservationStatus = z.infer<typeof ReservationStatusSchema>

/** Offre brute incluse dans `GET /reservations/me` (sans relations). */
export const ReservationOfferSchema = z.strictObject({
  id: z.uuid(),
  creatorId: z.uuid(),
  merchantId: z.uuid().nullable(),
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
  status: z.enum(['ACTIVE', 'SOLD_OUT', 'EXPIRED', 'SUSPENDED']),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
})
export type ReservationOffer = z.infer<typeof ReservationOfferSchema>

export const ReservationSchema = z.strictObject({
  id: z.uuid(),
  buyerId: z.uuid(),
  offerId: z.uuid(),
  offer: ReservationOfferSchema,
  buyer: z.strictObject({ id: z.uuid(), fullName: z.string() }),
  quantity: z.number().int().min(1),
  estimatedPickupTime: z.iso.datetime(),
  buyerConfirmed: z.boolean(),
  creatorConfirmed: z.boolean(),
  status: ReservationStatusSchema,
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
})
export type Reservation = z.infer<typeof ReservationSchema>

/** `POST /reservations` ne renvoie que la ligne créée, sans relations. */
export const CreatedReservationSchema = z.object({ id: z.uuid() })
export type CreatedReservation = z.infer<typeof CreatedReservationSchema>

export const CreateReservationPayloadSchema = z.strictObject({
  offerId: z.uuid(),
  quantity: z.number().int().min(1),
  estimatedPickupTime: z.iso.datetime(),
})
export type CreateReservationPayload = z.infer<typeof CreateReservationPayloadSchema>

export const ListReservationsParamsSchema = z.strictObject({
  role: z.enum(['buyer', 'creator']).optional(),
  status: ReservationStatusSchema.optional(),
})
export type ListReservationsParams = z.infer<typeof ListReservationsParamsSchema>

const PickupTimeSchema = z
  .string()
  .trim()
  .min(1, 'Date et heure de passage requises.')
  .refine((value) => !Number.isNaN(new Date(value).getTime()), 'Date ou heure invalide.')
  .transform((value) => new Date(value).toISOString())

/** Formulaire : stock disponible et date limite propres à l'offre affichée. */
export function reservationDraftSchema(
  offer: Pick<ReservationOffer, 'quantityAvailable' | 'pickupDeadline'>,
) {
  return z
    .strictObject({
      quantity: z.coerce.number().int().min(1).max(
        offer.quantityAvailable,
        `Au plus ${offer.quantityAvailable}.`,
      ),
      estimatedPickupTime: PickupTimeSchema,
    })
    .refine((value) => Date.parse(value.estimatedPickupTime) > Date.now(), {
      message: "L'heure de passage doit être strictement dans le futur.",
      path: ['estimatedPickupTime'],
    })
    .refine(
      (value) => Date.parse(value.estimatedPickupTime) <= Date.parse(offer.pickupDeadline),
      {
        message: 'Le passage doit avoir lieu avant la date limite de retrait.',
        path: ['estimatedPickupTime'],
      },
    )
}
export type ReservationDraft = z.infer<ReturnType<typeof reservationDraftSchema>>
