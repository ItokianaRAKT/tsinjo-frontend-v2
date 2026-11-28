import type { Unit } from '../schemas'

/** Prix malgache formaté comme la maquette : « 2 500 Ar ». */
export function formatAr(amount: number): string {
  return `${amount.toLocaleString('fr-FR').replace(/\u202f/g, ' ')} Ar`
}

/** Singulier de l’unité (« pièces » → « pièce ») pour les libellés courts. */
export function singularUnit(unit: Unit): string {
  return unit.endsWith('s') ? unit.slice(0, -1) : unit
}

/** Date ISO du backend → « 28/11/2026 18:00 ». */
export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('fr-FR', {
    dateStyle: 'short',
    timeStyle: 'short',
  })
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
