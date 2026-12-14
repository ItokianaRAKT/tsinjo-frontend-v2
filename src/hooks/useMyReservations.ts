import { useCallback, useEffect, useState } from 'react'
import type { Reservation } from '../schemas/reservation.schema'
import { getMyReservations } from '../services/reservations.service'
import { useAuthStore } from '../store/useAuthStore'

interface MyReservationsState {
  buyer: Reservation[] | null
  creator: Reservation[] | null
  loading: boolean
  error: string | null
  actionError: string | null
  clearActionError: () => void
  reload: () => Promise<void>
  act: (id: string, action: (id: string) => Promise<unknown>) => Promise<void>
}

const messageOf = (cause: unknown, fallback: string): string =>
  cause instanceof Error ? cause.message : fallback

/** Charge les deux listes de `GET /reservations/me` et rejoue une action puis les rafraîchit. */
export function useMyReservations(): MyReservationsState {
  const user = useAuthStore((state) => state.user)
  const [buyer, setBuyer] = useState<Reservation[] | null>(null)
  const [creator, setCreator] = useState<Reservation[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const fetchAll = useCallback(async (): Promise<{
    buyer: Reservation[] | null
    creator: Reservation[] | null
    error: string | null
  }> => {
    const [buyerResult, creatorResult] = await Promise.allSettled([
      getMyReservations({ role: 'buyer' }),
      getMyReservations({ role: 'creator' }),
    ])
    const failure = [buyerResult, creatorResult].find((result) => result.status === 'rejected')
    return {
      buyer: buyerResult.status === 'fulfilled' ? buyerResult.value : null,
      creator: creatorResult.status === 'fulfilled' ? creatorResult.value : null,
      error:
        failure?.status === 'rejected'
          ? messageOf(failure.reason, 'Réservations indisponibles.')
          : null,
    }
  }, [])

  const reload = useCallback(async (): Promise<void> => {
    setError(null)
    const result = await fetchAll()
    setBuyer(result.buyer)
    setCreator(result.creator)
    setError(result.error)
  }, [fetchAll])

  useEffect(() => {
    if (user === null) return
    let active = true
    fetchAll().then((result) => {
      if (!active) return
      setBuyer(result.buyer)
      setCreator(result.creator)
      setError(result.error)
    })
    return () => {
      active = false
    }
  }, [fetchAll, user])

  const act = async (id: string, action: (id: string) => Promise<unknown>): Promise<void> => {
    setActionError(null)
    try {
      await action(id)
      await reload()
    } catch (cause: unknown) {
      setActionError(messageOf(cause, 'Action impossible.'))
    }
  }

  return {
    buyer: user === null ? null : buyer,
    creator: user === null ? null : creator,
    loading: user !== null && buyer === null && creator === null && error === null,
    error,
    actionError,
    clearActionError: () => setActionError(null),
    reload,
    act,
  }
}
