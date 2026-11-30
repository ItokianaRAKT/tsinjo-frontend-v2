/** Prix malgache formaté comme la maquette : « 2 500 Ar ». */
export function formatAr(amount: number): string {
  return `${amount.toLocaleString('fr-FR').replace(/\u202f/g, ' ')} Ar`
}

/** Date ISO du backend → « 28/11/2026 18:00 ». */
export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('fr-FR', {
    dateStyle: 'short',
    timeStyle: 'short',
  })
}

/** Badge de réduction : uniquement si le backend fournit une remise positive. */
export function discountLabel(percentage: number | null): string | null {
  if (percentage === null || percentage <= 0) return null
  return `-${percentage.toLocaleString('fr-FR', { maximumFractionDigits: 0 })} %`
}

/** Badge de l'offre : une offre gratuite affiche « gratuit » plutôt qu'une remise. */
export function offerBadge(price: number, percentage: number | null): string | null {
  return price === 0 ? 'gratuit' : discountLabel(percentage)
}

/** Date seule : « 28/11/2026 » (la DLC n'a pas d'heure utile). */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('fr-FR')
}

/** Distance lisible : « 850 m » sous le kilomètre, « 2,4 km » au-delà. */
export function formatDistance(km: number): string {
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`
}

/** Distance Haversine en km (le détail d'une offre ne la renvoie pas). */
export function haversineKm(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number,
): number {
  const rad = (degrees: number): number => (degrees * Math.PI) / 180
  const dLat = rad(toLat - fromLat)
  const dLng = rad(toLng - fromLng)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(fromLat)) * Math.cos(rad(toLat)) * Math.sin(dLng / 2) ** 2
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}
