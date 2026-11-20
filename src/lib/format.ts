import type { Offer } from '../schemas'

/** Prix malgache formaté comme la maquette : « 2 500 Ar ». */
export function formatAr(amount: number): string {
  return `${amount.toLocaleString('fr-FR').replace(/\u202f/g, ' ')} Ar`
}

/** Singulier de l’unité (« pièces » → « pièce ») pour les libellés courts. */
export function singularUnit(unit: string): string {
  return unit.endsWith('s') ? unit.slice(0, -1) : unit
}

/** Date locale au format ISO (AAAA-MM-JJ), pour `input[type="date"]`. */
export function todayISO(): string {
  const day = new Date()
  const month = String(day.getMonth() + 1).padStart(2, '0')
  return `${day.getFullYear()}-${month}-${String(day.getDate()).padStart(2, '0')}`
}

/** Date ISO → « 26/11/2026 » (libellé DLC affiché sur les cartes). */
export function formatDlc(isoDate: string): string {
  const day = new Date(`${isoDate}T00:00:00`)
  if (Number.isNaN(day.getTime())) return isoDate
  return day.toLocaleDateString('fr-FR')
}

/**
 * Date ISO + heure « HH:MM » → libellé FR du retrait, combiné à la soumission
 * (« Aujourd’hui, 16 h 30 », « Demain, 12 h », « 26 nov., 9 h ») ;
 * renvoie `''` si l’une des deux saisies manque (refusé par `OfferSchema`).
 */
export function pickupLabel(dateISO: string, time: string): string {
  if (dateISO === '' || time === '') return ''
  const day = new Date(`${dateISO}T00:00:00`)
  if (Number.isNaN(day.getTime())) return ''
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const offset = Math.round((day.getTime() - today.getTime()) / 86_400_000)
  const dayLabel =
    offset === 0
      ? 'Aujourd’hui'
      : offset === 1
        ? 'Demain'
        : day.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
  const [hours, minutes] = time.split(':')
  const clock = minutes === undefined || minutes === '00' ? `${hours} h` : `${hours} h ${minutes}`
  return `${dayLabel}, ${clock}`
}

/** Quartier affiché : « Autre » est remplacé par la saisie du publier. */
export function placeLabel(offer: Pick<Offer, 'place' | 'placeCustom'>): string {
  return offer.place === 'Autre' ? offer.placeCustom ?? 'Autre' : offer.place
}

/** Unité affichée : « Autre » est remplacée par la saisie du publier. */
export function unitLabel(offer: Pick<Offer, 'unit' | 'unitCustom'>): string {
  return offer.unit === 'Autre' ? offer.unitCustom ?? 'Autre' : offer.unit
}
