import { useCallback, useEffect, useState } from 'react'
import { ApiError } from '../lib/apiError'
import type { Offer } from '../schemas/offer.schema'
import type { Reservation } from '../schemas/reservation.schema'
import { listOffers } from '../services/offers.service'
import { getMyReservations } from '../services/reservations.service'
import { useAuthStore } from '../store/useAuthStore'

export type ReservationOffer = Reservation['offer']

interface MyOffersState {
  online: Offer[]
  received: Reservation[]
  /** Offres épuisées ou expirées, connues via les réservations reçues. */
  finished: ReservationOffer[]
  loading: boolean
  error: string | null
  reload: () => void
}

/** Offres publiées par le compte connecté + réservations reçues dessus. */
export function useMyOffers(): MyOffersState {
  const userId = useAuthStore((state) => state.user?.id ?? null)
  const [online, setOnline] = useState<Offer[]>([])
  const [received, setReceived] = useState<Reservation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (userId === null) return
    let active = true
    // shortcut: l'API n'a pas de « mes offres » ; on filtre les 100 offres actives par créateur, à remplacer par un endpoint dédié.
    Promise.all([listOffers({ limit: 100 }), getMyReservations({ role: 'creator' })])
      .then(([offers, reservations]) => {
        if (!active) return
        setOnline(offers.filter((offer) => offer.creatorId === userId))
        setReceived(reservations)
        setError(null)
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof ApiError ? cause.message : 'Chargement de vos offres impossible.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [userId, version])

  const finished = [
    ...new Map(
      received
        .filter((reservation) => reservation.offer.status !== 'ACTIVE')
        .map((reservation) => [reservation.offerId, reservation.offer]),
    ).values(),
  ]

  const reload = useCallback(() => setVersion((value) => value + 1), [])
  return { online, received, finished, loading, error, reload }
}
