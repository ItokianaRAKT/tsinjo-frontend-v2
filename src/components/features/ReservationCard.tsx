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

type Status = {
  label: string
  tone: 'info' | 'accent' | 'success' | 'danger' | 'neutral'
  icon: 'bell' | 'clock' | 'check' | 'x'
}

function statusOf(reservation: Reservation, role: 'buyer' | 'creator'): Status {
  if (role === 'creator' && reservation.status === 'PENDING' && !reservation.creatorConfirmed) {
    return { label: 'Nouvelle', tone: 'info', icon: 'bell' }
  }
  if (reservation.status === 'PENDING') return { label: 'À récupérer', tone: 'accent', icon: 'clock' }
  if (reservation.status === 'COMPLETED') return { label: 'Récupérée', tone: 'success', icon: 'check' }
  if (reservation.status === 'NO_SHOW') return { label: 'Non récupérée', tone: 'danger', icon: 'x' }
  return { label: STATUS_LABEL[reservation.status], tone: 'neutral', icon: 'x' }
}

function quantityLabel(quantity: number): string {
  return quantity > 1 ? `${quantity} articles réservés` : '1 article réservé'
}

/** Carte de réservation : statut, informations de retrait et actions API. */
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
  const place = reservation.offer.quartier ?? reservation.offer.address
  const counterpart = role === 'creator' ? reservation.buyer.fullName : 'Votre réservation'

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
        <span className={`reservation-status ${status.tone}`}>
          <Icon name={status.icon} /> {status.label}
        </span>
      </div>

      <div className="reservation-details">
        <p className="reservation-card-kicker">
          {role === 'creator' ? 'Demande reçue' : 'Panier réservé'}
        </p>
        <h3>{reservation.offer.title}</h3>
        <p className="shop-name">{counterpart}</p>

        <div className="reservation-meta">
          <p>
            <Icon name="pin" /> {place}
          </p>
          <p>
            <Icon name="calendar" /> {formatDateTime(reservation.estimatedPickupTime)}
          </p>
          <p>
            <Icon name="bag" /> {quantityLabel(reservation.quantity)}
          </p>
        </div>

        <div className="reservation-confirmations" aria-label="Confirmations de récupération">
          <span className={reservation.buyerConfirmed ? 'is-done' : ''}>
            <Icon name={reservation.buyerConfirmed ? 'check' : 'clock'} /> Acheteur
          </span>
          <span className={reservation.creatorConfirmed ? 'is-done' : ''}>
            <Icon name={reservation.creatorConfirmed ? 'check' : 'clock'} /> Vendeur
          </span>
        </div>
      </div>

      <div className="reservation-action">
        <div className="reservation-price">
          <strong>{formatAr(reservation.offer.price * reservation.quantity)}</strong>
          {originalPrice !== null && originalPrice > reservation.offer.price && (
            <span>{formatAr(originalPrice * reservation.quantity)}</span>
          )}
        </div>

        {pending && !ownConfirmed && (
          <button
            type="button"
            className="filled"
            disabled={busy}
            onClick={() => void run(onConfirm)}
          >
            {busy ? 'Confirmation…' : 'Confirmer la récupération'} <Icon name="arrow" />
          </button>
        )}
        {pending && ownConfirmed && (
          <p className="reservation-waiting">En attente de l’autre confirmation.</p>
        )}
        {pending && (
          <button type="button" disabled={busy} onClick={() => void run(onCancel)}>
            {busy ? 'Annulation…' : 'Annuler la réservation'}
          </button>
        )}

        <Link className="reservation-detail-link" to={`/offers/${reservation.offer.id}`}>
          Voir l’offre <Icon name="arrow" />
        </Link>
      </div>

      {error !== null && (
        <p role="alert" className="publish-error reservation-card-error">
          {error}
        </p>
      )}
      {children ? <div className="reservation-extra">{children}</div> : null}
    </article>
  )
}
