import { z } from 'zod'
import { RoleSchema } from './auth.schema'

/**
 * Utilisateur renvoyé par l'API (`POST /auth/register`, `GET /users/me`) :
 * `passwordHash` est retiré côté backend, `merchant` n'est présent que sur `/me`.
 */
export const UserSchema = z.strictObject({
  id: z.uuid(),
  email: z.email().nullable(),
  phone: z.string(),
  isPhoneVerified: z.boolean(),
  fullName: z.string(),
  role: RoleSchema,
  consecutiveCancellations: z.number().int(),
  creatorCancellationCount: z.number().int(),
  acceptedReportsCount: z.number().int(),
  suspensionCount: z.number().int(),
  suspendedUntil: z.iso.datetime().nullable(),
  isPermanentlyBanned: z.boolean(),
  isManuallyBlocked: z.boolean(),
  blockReason: z.string().nullable(),
  deletedAt: z.iso.datetime().nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  merchant: z.object({ id: z.string() }).nullable().optional(),
})
export type User = z.infer<typeof UserSchema>

/** Corps de `PATCH /users/me` : champ e-mail vide = suppression de l'e-mail. */
export const UpdateProfilePayloadSchema = z.strictObject({
  fullName: z.string().trim().min(2, '2 caractères minimum.').max(100),
  email: z
    .union([z.literal(''), z.email('Adresse e-mail invalide.')])
    .transform((value) => (value === '' ? undefined : value))
    .optional(),
})
export type UpdateProfilePayload = z.infer<typeof UpdateProfilePayloadSchema>
