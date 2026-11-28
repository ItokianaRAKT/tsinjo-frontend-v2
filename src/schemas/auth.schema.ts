import { z } from 'zod'

/** Rôles du backend Prisma (`enum Role`). */
export const RoleSchema = z.enum(['USER', 'MERCHANT', 'ADMIN'])
export type Role = z.infer<typeof RoleSchema>

/** Format E.164 simplifié du backend (`auth.dto.ts`). */
export const PHONE_REGEX = /^\+?[1-9]\d{7,14}$/

/** Réponse de `POST /auth/login` et `POST /auth/refresh`. */
export const AuthTokensResponseSchema = z.strictObject({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
})
export type AuthTokensResponse = z.infer<typeof AuthTokensResponseSchema>

/** Corps de `POST /auth/register`. */
export const RegisterPayloadSchema = z.strictObject({
  fullName: z.string().trim().min(2, '2 caractères minimum.').max(100, '100 caractères maximum.'),
  phone: z.string().trim().regex(PHONE_REGEX, 'Numéro invalide (ex. +261341234567).'),
  email: z.email('Adresse e-mail invalide.').optional(),
  password: z.string().min(8, '8 caractères minimum.'),
  role: z.enum(['USER', 'MERCHANT']).optional(),
})
export type RegisterPayload = z.infer<typeof RegisterPayloadSchema>

/** Corps de `POST /auth/login` (`identifier` = téléphone ou e-mail). */
export const LoginPayloadSchema = z.strictObject({
  identifier: z.string().trim().min(1, 'Téléphone ou e-mail requis.'),
  password: z.string().min(1, 'Mot de passe requis.'),
})
export type LoginPayload = z.infer<typeof LoginPayloadSchema>

/** Corps de `POST /auth/verify-phone-webhook`. */
export const VerifyPhonePayloadSchema = z.strictObject({
  phone: z.string().trim().regex(PHONE_REGEX, 'Numéro invalide (ex. +261341234567).'),
  code: z.string().trim().regex(/^[A-Za-z0-9]{6}$/, 'Code à 6 caractères.'),
})
export type VerifyPhonePayload = z.infer<typeof VerifyPhonePayloadSchema>

/** Réponses `{ message }` de `verify-phone-webhook` et `logout`. */
export const MessageResponseSchema = z.strictObject({ message: z.string() })
