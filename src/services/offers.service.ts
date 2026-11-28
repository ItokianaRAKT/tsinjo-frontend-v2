import { z } from 'zod'
import { apiRequest } from '../lib/apiClient'
import {
  ListOffersParamsSchema,
  OfferSchema,
  type ListOffersParams,
  type Offer,
} from '../schemas/offer.schema'

const OfferListSchema = z.array(OfferSchema)

/** Sérialise les filtres non vides en query string (`?category=...&q=...`). */
function queryOf(params: ListOffersParams): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(ListOffersParamsSchema.parse(params))) {
    if (value !== undefined && value !== '') search.set(key, String(value))
  }
  const query = search.toString()
  return query === '' ? '' : `?${query}`
}

/** Catalogue public : filtres, recherche, tri et distance Haversine. */
export async function listOffers(params: ListOffersParams): Promise<Offer[]> {
  return apiRequest(`/offers${queryOf(params)}`, {
    schema: OfferListSchema,
    auth: false,
  })
}

/** Détail public d'une offre (le backend renvoie aussi `discountPercentage`). */
export async function getOffer(id: string): Promise<Offer> {
  return apiRequest(`/offers/${encodeURIComponent(id)}`, {
    schema: OfferSchema,
    auth: false,
  })
}
