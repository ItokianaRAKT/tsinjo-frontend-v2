import { z } from 'zod'
import {
  CategorySchema,
  ImpactStatsSchema,
  MerchantSchema,
  OfferIdSchema,
  OfferSchema,
  ReservationSchema,
  UserProfileSchema,
  type Category,
  type CategoryInput,
  type ImpactStats,
  type ImpactStatsInput,
  type Merchant,
  type MerchantInput,
  type Offer,
  type Reservation,
  type ReservationInput,
  type UserProfile,
  type UserProfileInput,
} from '../schemas'
import { RAW_OFFERS } from './mockOffers'

/* ------------------------------------------------------------------ *
 * Données mockées : reprises de la maquette HTML/CSS/JS (prototype),
 * parsées par les schémas Zod à l’import pour garantir leur validité.
 * ------------------------------------------------------------------ */

const RAW_CATEGORIES: readonly CategoryInput[] = [
  { id: 'fruits', label: 'Fruits', icon: 'apple' },
  { id: 'legumes', label: 'Légumes', icon: 'carrot' },
  { id: 'boulangerie', label: 'Boulangerie', icon: 'bread' },
  { id: 'produits-laitiers', label: 'Produits laitiers', icon: 'milk' },
  { id: 'autres', label: 'Autres', icon: 'dots' },
]

const RAW_MERCHANTS: readonly MerchantInput[] = [
  { id: 'ferme-ambohimanarina', name: 'Ferme d’Ambohimanarina', place: 'Ambohimanarina' },
  { id: 'marche-anosibe', name: 'Marché d’Anosibe', place: 'Isotry' },
  { id: 'boulangerie-soarano', name: 'Boulangerie Soarano', place: 'Analakely' },
  { id: 'laiterie-ankorondrano', name: 'Laiterie Ankorondrano', place: 'Ankorondrano' },
  { id: 'etal-voahangy', name: 'Étal Mme Voahangy', place: 'Andravoahangy' },
  { id: 'marche-analakely', name: 'Marché d’Analakely', place: 'Analakely' },
  { id: 'patisserie-isoraka', name: 'Pâtisserie d’Isoraka', place: 'Isoraka' },
  { id: 'collectif-maraichers', name: 'Collectif des maraîchers', place: '67 Ha' },
  { id: 'etal-behoririka', name: 'Étal de Behoririka', place: 'Behoririka' },
  { id: 'epicerie-ambohijatovo', name: 'Épicerie d’Ambohijatovo', place: 'Ambohijatovo' },
]

const RAW_USERS: readonly UserProfileInput[] = [
  {
    id: 'hanta-rakoto',
    name: 'Hanta Rakoto',
    role: 'Particulier',
    zone: 'Isoraka',
    bio: 'J’aime cuisiner de saison et ne rien jeter.',
  },
  {
    id: 'voahangy-rakotomalala',
    name: 'Mme Voahangy Rakotomalala',
    role: 'Commerçant',
    zone: 'Andravoahangy',
    bio: 'Étal au marché d’Andravoahangy depuis quinze ans : je vends ce qui reste à la fin de la journée.',
  },
  {
    id: 'tojo-andrianina',
    name: 'Tojo Andrianina',
    role: 'Producteur',
    zone: '67 Ha',
    bio: 'Maraîcher à 67 Ha. Mes légumes au calibre imparfait trouvent preneur ici.',
  },
]

const RAW_RESERVATIONS: readonly ReservationInput[] = [
  {
    id: 1,
    offerId: 3,
    userId: 'hanta-rakoto',
    quantity: 6,
    status: 'Récupérée',
    code: 'TSJ-4821',
  },
  {
    id: 2,
    offerId: 1,
    userId: 'hanta-rakoto',
    quantity: 3,
    status: 'Confirmée',
    code: 'TSJ-7305',
  },
  {
    id: 3,
    offerId: 7,
    userId: 'hanta-rakoto',
    quantity: 2,
    status: 'En attente',
    code: 'TSJ-1964',
  },
]

const RAW_FAVORITES = [2, 6]
const RAW_STATS: ImpactStatsInput = {
  kgSaved: 4280,
  partnerMerchants: 312,
  mealsShared: 9640,
}

/** Catégories affichées dans la barre de filtres et le hero. */
export const categories: readonly Category[] = z
  .array(CategorySchema)
  .parse(RAW_CATEGORIES)

/** Commerces (« vendeurs ») publiant des offres. */
export const merchants: readonly Merchant[] = z
  .array(MerchantSchema)
  .parse(RAW_MERCHANTS)

/** Offres anti-gaspi disponibles. */
export const offers: readonly Offer[] = z.array(OfferSchema).parse(RAW_OFFERS)

/** Comptes utilisateurs (profil, rôles, quartiers). */
export const users: readonly UserProfile[] = z
  .array(UserProfileSchema)
  .parse(RAW_USERS)

/** Réservations enregistrées, avec codes de retrait. */
export const reservations: readonly Reservation[] = z
  .array(ReservationSchema)
  .parse(RAW_RESERVATIONS)

/** Ids d’offres mises en favoris par l’utilisateur courant. */
export const favoriteOfferIds: readonly number[] = z
  .array(OfferIdSchema)
  .parse(RAW_FAVORITES)

/** Chiffres d’impact de la page d’accueil. */
export const impactStats: ImpactStats = ImpactStatsSchema.parse(RAW_STATS)

/** Profil connecté pour la démo. */
export const currentUser: UserProfile = users[0]
