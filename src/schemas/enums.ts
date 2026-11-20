import { z } from 'zod'

/** Quartiers d’Antananarivo couverts par la maquette. */
export const PLACE_VALUES = [
  'Analakely',
  'Isoraka',
  'Ankorondrano',
  'Behoririka',
  'Andraharo',
  'Isotry',
  'Ambohijatovo',
  '67 Ha',
  'Ambohimanarina',
  'Andravoahangy',
] as const
export const PlaceSchema = z.enum(PLACE_VALUES)
export type Place = z.infer<typeof PlaceSchema>

/** Quartiers proposés au publier : ceux de la maquette + « Autre » (saisie libre). */
export const OFFER_PLACE_VALUES = [...PLACE_VALUES, 'Autre'] as const
export const OfferPlaceSchema = z.enum(OFFER_PLACE_VALUES)
export type OfferPlace = z.infer<typeof OfferPlaceSchema>

/** Unités de vente proposées au publier (champ « Unité » du formulaire). */
export const UNIT_VALUES = ['kg', 'pièces', 'pots', 'bottes', 'sacs'] as const
export const UnitSchema = z.enum(UNIT_VALUES)
export type Unit = z.infer<typeof UnitSchema>

/** Unités proposées au publier : celles de la maquette + « Autre » (saisie libre). */
export const OFFER_UNIT_VALUES = [...UNIT_VALUES, 'Autre'] as const
export const OfferUnitSchema = z.enum(OFFER_UNIT_VALUES)
export type OfferUnit = z.infer<typeof OfferUnitSchema>

/**
 * Libellé du créneau de retrait, combiné à la soumission du formulaire
 * (date `AAAA-MM-JJ` + heure `HH:MM` → « Aujourd’hui, 16 h 30 »).
 */
export const PickupWindowSchema = z.string().trim().min(3).max(60)
export type PickupWindow = z.infer<typeof PickupWindowSchema>

/** Cycle de vie d’une réservation (côté acheteur). */
export const RESERVATION_STATUS_VALUES = [
  'En attente',
  'Confirmée',
  'Récupérée',
  'Annulée',
] as const
export const ReservationStatusSchema = z.enum(RESERVATION_STATUS_VALUES)
export type ReservationStatus = z.infer<typeof ReservationStatusSchema>

/** Cycle de vie d’une offre publiée (côté commerçant). */
export const PUBLICATION_STATUS_VALUES = [
  'Active',
  'Réservée',
  'Terminée',
  'Retirée',
] as const
export const PublicationStatusSchema = z.enum(PUBLICATION_STATUS_VALUES)
export type PublicationStatus = z.infer<typeof PublicationStatusSchema>

/** Rôles des utilisateurs de la plateforme. */
export const USER_ROLE_VALUES = [
  'Particulier',
  'Commerçant',
  'Producteur',
] as const
export const UserRoleSchema = z.enum(USER_ROLE_VALUES)
export type UserRole = z.infer<typeof UserRoleSchema>

/** Tri disponible sur la page « Explorer » (`<select id="sort">`). */
export const SORT_OPTION_VALUES = ['off', 'pa', 'pd', 'end'] as const
export const SortOptionSchema = z.enum(SORT_OPTION_VALUES)
export type SortOption = z.infer<typeof SortOptionSchema>
