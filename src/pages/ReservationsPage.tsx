import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ReservationCard } from '../components/features/ReservationCard'
import { ReviewForm } from '../components/features/ReviewForm'
import type { Reservation } from '../schemas/reservation.schema'
import {
  cancelByBuyer,
  cancelByCreator,
  confirmPickup,
  getMyReservations,
} from '../services/reservations.service'
import { useAuthStore } from '../store/useAuthStore'

type Tab = 'buyer' | 'creator'

const TAB_LABEL: Record<Tab, string> = {
  buyer: 'Mes réservations (Acheteur)',
  creator: 'Réservations reçues (Vendeur)',
}
const TAB_CLASS =
  'cursor-pointer rounded-full border-0 px-4 py-2 text-sm font-semibold shadow-[inset_0_0_0_1.5px_var(--color-line)]'

/** Route `/reservations` : suivi API des deux côtés de la double validation. */
export function ReservationsPage() {
  const user = useAuthStore((state) => state.user)
  const [tab, setTab] = useState<Tab>('buyer')
  const [reservations, setReservations] = useState<Reservation[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [reviewed, setReviewed] = useState<ReadonlySet<string>>(new Set())

  const fetchReservations = useCallback(() => getMyReservations({ role: tab }), [tab])

  const load = async (): Promise<void> => {
    try {
      setReservations(await fetchReservations())
      setError(null)
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : 'Réservations indisponibles.')
    }
  }

  useEffect(() => {
    if (user === null) return
    let active = true
    fetchReservations()
      .then((list) => {
        if (active) {
          setReservations(list)
          setError(null)
        }
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Réservations indisponibles.')
      })
    return () => {
      active = false
    }
  }, [fetchReservations, user])

  const act = async (
    id: string,
    action: (id: string) => Promise<unknown>,
  ): Promise<void> => {
    setActionError(null)
    try {
      await action(id)
      await load()
    } catch (cause: unknown) {
      setActionError(cause instanceof Error ? cause.message : 'Action impossible.')
    }
  }

  return (
    <section className="px-pad py-14">
      <p className="text-[0.82rem] font-semibold uppercase tracking-[0.08em] text-leaf">
        Mon espace
      </p>
      <h1 className="mt-3 max-w-[18ch] text-[clamp(2.4rem,6vw,4.2rem)]">Mes réservations</h1>
      <p className="mt-4 max-w-[52ch] text-ink-2">
        Double validation de la récupération : chaque côté confirme indépendamment la remise du
        panier.
      </p>

      {user === null ? (
        <p className="mt-8">
          <Link to="/login" className="font-semibold text-leaf underline">
            Connectez-vous
          </Link>{' '}
          pour suivre vos réservations.
        </p>
      ) : (
        <>
          <div role="tablist" aria-label="Type de réservations" className="mt-8 flex flex-wrap gap-2">
            {(['buyer', 'creator'] as const).map((value) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={tab === value}
                onClick={() => setTab(value)}
                className={`${TAB_CLASS} ${tab === value ? 'bg-ink text-paper' : 'bg-paper-2 text-ink'}`}
              >
                {TAB_LABEL[value]}
              </button>
            ))}
          </div>

          <p className="mt-6 text-ink-2" aria-live="polite">
            {reservations === null ? 'Chargement…' : `${reservations.length} réservation(s)`}
          </p>
          {error !== null && (
            <p role="alert" className="mt-3 font-semibold text-warn">
              {error}
            </p>
          )}
          {actionError !== null && (
            <p role="alert" className="mt-3 font-semibold text-warn">
              {actionError}
            </p>
          )}

          <div className="mt-4 grid gap-4">
            {(reservations ?? []).map((reservation) => (
              <ReservationCard
                key={reservation.id}
                reservation={reservation}
                role={tab}
                onConfirm={(id) => act(id, confirmPickup)}
                onCancel={(id) => act(id, tab === 'buyer' ? cancelByBuyer : cancelByCreator)}
              >
                {tab === 'buyer' &&
                  reservation.status === 'COMPLETED' &&
                  !reviewed.has(reservation.id) && (
                    <ReviewForm
                      reservationId={reservation.id}
                      targetType="OFFER"
                      onCreated={() =>
                        setReviewed((current) => new Set(current).add(reservation.id))
                      }
                    />
                  )}
              </ReservationCard>
            ))}
          </div>
        </>
      )}
    </section>
  )
}
