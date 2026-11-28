import type { FoodCategory } from '../schemas/offer.schema'

/** Catégorie backend → variante de dégradé de la maquette. */
const VARIANTS: Record<FoodCategory, string> = {
  BOULANGERIE: 'bread',
  PLATS_CUISINES: 'meal',
  FRUITS_ET_LEGUMES: 'apples',
  PRODUITS_LAITIERS: 'yogurt',
  VIANDES_ET_POISSONS: 'fish',
  EPICERIE_SECHE: 'granola',
  CONSERVES: 'canned',
  BOISSONS: 'juice',
  PANIER_SURPRISE: 'basket',
  AUTRES: 'meal',
}

export function variantOf(category: FoodCategory): string {
  return VARIANTS[category]
}
