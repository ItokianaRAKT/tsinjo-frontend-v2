import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { formatAr, formatDateTime } from '../../lib/format'
import { variantOf } from '../../lib/makeVariants'
import type { Reservation, ReservationStatus } from '../../schemas/reservation.schema'
import { PhotoPlaceholder } from '../figma/MakeUI'
import { Icon } from '../ui/Icon'

interface ReservationCardProps {
  reservation: Reservation
  role: 'buyer' | 'creator'
  onConfirm: (id: string) => Promise<void>
  onCancel: (id: string) => Promise<void>
  children?: ReactNode
}

const STATUS_LABEL: Record<ReservationStatus, string> = {
  PENDING: 'À récupérer',
  COMPLETED: 'Récupérée',
  NO_SHOW: 'Non récupérée',
  CANCELLED_BY_BUYER: 'Annulée par l’acheteur',
  CANCELLED_BY_CREATOR: 'Annulée par le vendeur',
}

function statusOf(reservation: Reservation, role: 'buyer' | 'creator'): { label: string; className: string } {
  if (role === 'creator' && reservation.status === 'PENDING' && !reservation.creatorConfirmed) {
    return { label: 'Nouvelle', className: 'new' }
  }
  if (reservation.status === 'COMPLETED') return { label: 'Récupérée', className: 'delivery' }
  return { label: STATUS_LABEL[reservation.status], className: '' }
}

/** Carte de réservation du Make, branchée sur les actions de validation API. */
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
  const status = statusOf(reservation, role)
  const originalPrice = reservation.offer.originalPrice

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
    <article className="reservation-card">
      <div className="reservation-photo">
        <PhotoPlaceholder
          label={`Photo · ${reservation.offer.title}`}
          variant={variantOf(reservation.offer.category)}
        />
        <span className={`reservation-status ${status.className}`}>
          <Icon name="check" /> {status.label}
        </span>
      </div>

      <div className="reservation-details">
        <h3>{reservation.offer.title}</h3>
        <p className="shop-name">
          {role === 'creator' ? reservation.buyer.fullName : 'Votre réservation'}
        </p>
        <p>
          <Icon name="pin" /> {reservation.offer.quartier ?? reservation.offer.address}
        </p>
        <p>
          <Icon name="calendar" /> {formatDateTime(reservation.estimatedPickupTime)}
        </p>
        <p>
          <Icon name="bag" /> {role === 'creator' ? 'Réservation reçue' : 'Réservation effectuée'}
        </p>
        <p>
          <Icon name={reservation.buyerConfirmed ? 'check' : 'x'} /> Acheteur ·{' '}
          <Icon name={reservation.creatorConfirmed ? 'check' : 'x'} /> Vendeur
        </p>
      </div>

      <div className="reservation-action">
        <strong>{formatAr(reservation.offer.price * reservation.quantity)}</strong>
        {originalPrice !== null && originalPrice > reservation.offer.price && (
          <span>{formatAr(originalPrice * reservation.quantity)}</span>
        )}
        {pending && !ownConfirmed && (
          <button
            type="button"
            className="filled"
            disabled={busy}
            onClick={() => void run(onConfirm)}
          >
            Confirmer la récupération <Icon name="arrow" />
          </button>
        )}
        {pending && (
          <button type="button" disabled={busy} onClick={() => void run(onCancel)}>
            Annuler la réservation
          </button>
        )}
        <Link className="reservation-detail-link" to={`/offers/${reservation.offer.id}`}>
          Voir le détail <Icon name="arrow" />
        </Link>
      </div>

      {error !== null && (
        <p role="alert" className="font-semibold text-warn">
          {error}
        </p>
      )}
      {children}
    </article>
  )
}
