import { Link } from 'react-router-dom'
import { formatDateTime } from '../../../lib/format'
import type { Reservation, ReservationStatus } from '../../../schemas/reservation.schema'
import { Icon } from '../../ui/Icon'

const STATUS: Record<ReservationStatus, string> = {
  PENDING: 'En attente',
  COMPLETED: 'Récupérée',
  NO_SHOW: 'Non récupérée',
  CANCELLED_BY_BUYER: 'Annulée par l’acheteur',
  CANCELLED_BY_CREATOR: 'Annulée par vous',
}

/** Réservations reçues sur mes offres ; la gestion (retrait, annulation) vit dans Mes réservations. */
export function ReceivedReservations({ reservations }: { reservations: Reservation[] }) {
  return (
    <div className="received">
      <ul className="received-list">
        {reservations.map((reservation) => (
          <li key={reservation.id} className="received-row">
            <span className="received-avatar" aria-hidden="true">
              {reservation.buyer.fullName.slice(0, 1).toUpperCase()}
            </span>
            <div>
              <strong>{reservation.buyer.fullName}</strong>
              <p>
                {reservation.quantity} × {reservation.offer.title}
              </p>
            </div>
            <p className="received-time">
              <Icon name="clock" /> {formatDateTime(reservation.estimatedPickupTime)}
            </p>
            <span className={`received-status received-status--${reservation.status.toLowerCase()}`}>
              {STATUS[reservation.status]}
            </span>
          </li>
        ))}
      </ul>
      <Link to="/reservations" className="offers-link">
        Gérer les retraits dans Mes réservations
      </Link>
    </div>
  )
}
