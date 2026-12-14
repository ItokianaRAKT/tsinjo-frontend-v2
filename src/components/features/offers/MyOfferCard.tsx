import { Link } from 'react-router-dom'
import { formatAr } from '../../../lib/format'
import { variantOf } from '../../../lib/makeVariants'
import { mainImageOf, type Offer } from '../../../schemas/offer.schema'
import type { ReservationOffer } from '../../../hooks/useMyOffers'
import { PhotoPlaceholder } from '../../figma/MakeUI'
import { Icon } from '../../ui/Icon'

const STATUS: Record<ReservationOffer['status'], string> = {
  ACTIVE: 'En ligne',
  SOLD_OUT: 'Épuisée',
  EXPIRED: 'Expirée',
  SUSPENDED: 'Suspendue',
}

interface MyOfferCardProps {
  offer: Offer | ReservationOffer
  reservations: number
}

/** Carte d'une offre publiée : statut, lieu, prix et nombre de réservations reçues. */
export function MyOfferCard({ offer, reservations }: MyOfferCardProps) {
  const status = 'status' in offer ? offer.status : 'ACTIVE'
  const image = 'images' in offer ? mainImageOf(offer)?.url : undefined
  return (
    <article className="my-offer">
      <div className="my-offer-photo">
        <PhotoPlaceholder label={`Photo · ${offer.title}`} variant={variantOf(offer.category)} image={image} />
        <span className={`my-offer-status my-offer-status--${status.toLowerCase()}`}>
          <i aria-hidden="true" /> {STATUS[status]}
        </span>
      </div>
      <div className="my-offer-body">
        <h3>
          <Link to={`/offers/${offer.id}`}>{offer.title}</Link>
        </h3>
        <p>
          <Icon name="pin" /> {offer.quartier ?? offer.address}
        </p>
        <div className="my-offer-foot">
          <strong>{offer.price === 0 ? 'Gratuit' : formatAr(offer.price)}</strong>
          <span className="my-offer-count">
            {reservations} réservation{reservations > 1 ? 's' : ''}
          </span>
        </div>
      </div>
    </article>
  )
}
