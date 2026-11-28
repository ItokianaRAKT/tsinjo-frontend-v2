import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CoralBurst, LeafMark } from '../components/figma/MakeUI'
import { ReservationCard } from '../components/features/ReservationCard'
import { ReviewForm } from '../components/features/ReviewForm'
import { Icon } from '../components/ui/Icon'
import type { Reservation } from '../schemas/reservation.schema'
import {
  cancelByBuyer,
  cancelByCreator,
  confirmPickup,
  getMyReservations,
} from '../services/reservations.service'
import { useAuthStore } from '../store/useAuthStore'

type Tab = 'buyer' | 'creator'

function messageOf(cause: unknown, fallback: string): string {
  return cause instanceof Error ? cause.message : fallback
}

/** Route `/reservations` : les deux listes du Make, alimentées par `GET /reservations/me`. */
export function ReservationsPage() {
  const user = useAuthStore((state) => state.user)
  const [tab, setTab] = useState<Tab>('buyer')
  const [buyer, setBuyer] = useState<Reservation[] | null>(null)
  const [creator, setCreator] = useState<Reservation[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [reviewed, setReviewed] = useState<ReadonlySet<string>>(new Set())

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
      const result = await fetchAll()
      setBuyer(result.buyer)
      setCreator(result.creator)
      setError(result.error)
    } catch (cause: unknown) {
      setActionError(messageOf(cause, 'Action impossible.'))
    }
  }

  const scrollToSection = (id: string): void => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="reservations-page">
      <section className="reservations-hero frame">
        <div className="reservations-hero-copy">
          <Link className="back-link" to="/profile">
            <Icon name="back" /> Mon compte
          </Link>
          <h1>
            Mes
            <br />
            <span>réservations</span> <LeafMark />
          </h1>
          <p>
            Retrouvez ici toutes vos réservations,
            <br />
            qu’elles soient en cours ou passées.
          </p>
        </div>
        <div className="reservations-hero-image">
          <img
            src="/assets/reservations-hero.jpg"
            alt="Produits locaux sur un étal de marché"
          />
          <span>
            Ensemble,
            <br />
            luttons contre
            <br />
            le gaspillage !
          </span>
          <CoralBurst />
        </div>
      </section>

      <section className="reservations-content frame">
        <div className="reservation-tabs">
          <button
            type="button"
            className={tab === 'buyer' ? 'active' : ''}
            onClick={() => {
              setTab('buyer')
              scrollToSection('buyer-reservations')
            }}
          >
            <Icon name="bag" /> Mes réservations (Acheteur)
          </button>
          <button
            type="button"
            className={tab === 'creator' ? 'active' : ''}
            onClick={() => {
              setTab('creator')
              scrollToSection('seller-reservations')
            }}
          >
            <Icon name="calendar" /> Réservations reçues (Vendeur)
          </button>
        </div>

        {user === null ? (
          <p>
            <Link to="/login" className="font-semibold underline">
              Connectez-vous
            </Link>{' '}
            pour suivre vos réservations.
          </p>
        ) : (
          <>
            {error !== null && (
              <p role="alert" className="font-semibold text-warn">
                {error}
              </p>
            )}
            {actionError !== null && (
              <p role="alert" className="font-semibold text-warn">
                {actionError}
              </p>
            )}

            <div className="reservation-group" id="buyer-reservations">
              <div className="reservation-group-heading">
                <h2>
                  <Icon name="bag" /> Mes réservations (Acheteur)
                </h2>
                <span>
                  <i className="green" /> {buyer?.length ?? 0} réservations actives
                </span>
              </div>
              <div className="reservation-list">
                {(buyer ?? []).map((reservation) => (
                  <ReservationCard
                    key={reservation.id}
                    reservation={reservation}
                    role="buyer"
                    onConfirm={(id) => act(id, confirmPickup)}
                    onCancel={(id) => act(id, cancelByBuyer)}
                  >
                    {reservation.status === 'COMPLETED' && !reviewed.has(reservation.id) && (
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
            </div>

            <div className="reservation-group" id="seller-reservations">
              <div className="reservation-group-heading">
                <h2>
                  <Icon name="calendar" /> Réservations reçues (Vendeur)
                </h2>
                <span>
                  <i /> {creator?.length ?? 0} nouvelles réservations
                </span>
              </div>
              <div className="reservation-list">
                {(creator ?? []).map((reservation) => (
                  <ReservationCard
                    key={reservation.id}
                    reservation={reservation}
                    role="creator"
                    onConfirm={(id) => act(id, confirmPickup)}
                    onCancel={(id) => act(id, cancelByCreator)}
                  />
                ))}
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  )
}
