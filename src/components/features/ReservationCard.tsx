import { useState, type ReactNode } from 'react'
import { formatAr, formatDateTime } from '../../lib/format'
import type { Reservation, ReservationStatus } from '../../schemas/reservation.schema'

interface ReservationCardProps {
  reservation: Reservation
  role: 'buyer' | 'creator'
  onConfirm: (id: string) => Promise<void>
  onCancel: (id: string) => Promise<void>
  children?: ReactNode
}

const STATUS_LABEL: Record<ReservationStatus, string> = {
  PENDING: 'En attente de récupération',
  COMPLETED: 'Récupérée',
  NO_SHOW: 'Non récupérée',
  CANCELLED_BY_BUYER: 'Annulée par l’acheteur',
  CANCELLED_BY_CREATOR: 'Annulée par le vendeur',
}

const BADGE =
  'rounded-full px-3 py-1 text-xs font-semibold shadow-[inset_0_0_0_1.5px_var(--color-line)]'
const ACTION =
  'cursor-pointer rounded-full border-0 px-4 py-2 text-sm font-semibold shadow-[inset_0_0_0_1.5px_var(--color-ink)] disabled:opacity-60'

function ValidationBadge({ label, confirmed }: { label: string; confirmed: boolean }) {
  return (
    <span className={`${BADGE} ${confirmed ? 'bg-mint text-ink' : 'bg-paper-2 text-ink-2'}`}>
      {label} : {confirmed ? 'validé' : 'en attente'}
    </span>
  )
}

/** Carte de suivi d'une réservation backend, côté acheteur ou vendeur. */
export function ReservationCard({
  reservation,
  role,
  onConfirm,
  onCancel,
  children,
}: ReservationCardProps) {
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const ownConfirmed = role === 'buyer' ? reservation.buyerConfirmed : reservation.creatorConfirmed
  const pending = reservation.status === 'PENDING'
  const showConfirm = pending && !ownConfirmed

  const run = async (action: (id: string) => Promise<void>): Promise<void> => {
    setBusy(true)
    setError(null)
    try {
      await action(reservation.id)
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : 'Action impossible.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <article className="grid gap-4 rounded-[1.6rem_0.6rem_1.6rem_0.6rem] bg-paper-2 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-h3">{reservation.offer.title}</h2>
          <p className="mt-1 text-sm text-ink-2">
            {reservation.quantity} × {formatAr(reservation.offer.price)} ·{' '}
            {reservation.offer.address}
          </p>
        </div>
        <span className={`${BADGE} bg-lime text-ink`}>{STATUS_LABEL[reservation.status]}</span>
      </div>

      <p className="text-sm text-ink-2">
        Passage prévu : {formatDateTime(reservation.estimatedPickupTime)}
        {role === 'creator' && ` · Acheteur : ${reservation.buyer.fullName}`}
      </p>

      <div className="flex flex-wrap gap-2">
        <ValidationBadge label="Acheteur" confirmed={reservation.buyerConfirmed} />
        <ValidationBadge label="Vendeur" confirmed={reservation.creatorConfirmed} />
      </div>

      {reservation.buyerConfirmed && reservation.creatorConfirmed && (
        <p className="text-sm font-semibold text-leaf">
          Double validation effectuée : réservation complétée.
        </p>
      )}

      {showConfirm && (
        <button
          type="button"
          disabled={busy}
          onClick={() => void run(onConfirm)}
          className="cursor-pointer justify-self-start rounded-full border-0 bg-ink px-5 py-2.5 text-sm font-semibold text-paper disabled:opacity-60"
        >
          Confirmer la récupération
        </button>
      )}

      {pending && (
        <div className="grid gap-2 border-t border-line pt-3">
          <button
            type="button"
            disabled={busy}
            onClick={() => void run(onCancel)}
            className={`${ACTION} justify-self-start`}
          >
            Annuler la réservation
          </button>
          {role === 'buyer' && (
            <p className="text-xs text-ink-2">
              Attention : 3 annulations consécutives entraînent une suspension de 7 jours du
              compte.
            </p>
          )}
        </div>
      )}

      {error !== null && (
        <p role="alert" className="text-sm font-semibold text-warn">
          {error}
        </p>
      )}
      {children}
    </article>
  )
}
