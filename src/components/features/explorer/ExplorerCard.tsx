import { Link } from 'react-router-dom'
import { formatAr, formatDistance, offerBadge } from '../../../lib/format'
import { variantOf } from '../../../lib/makeVariants'
import { mainImageOf, type Offer } from '../../../schemas/offer.schema'
import { isFavoriteSelector, useUserStore } from '../../../store'
import { PhotoPlaceholder } from '../../figma/MakeUI'
import { Icon } from '../../ui/Icon'

interface ExplorerCardProps {
  offer: Offer
  selected: boolean
  onSelect: (id: string) => void
}

/** Carte du catalogue ; survol / focus = pin actif sur la carte. */
export function ExplorerCard({ offer, selected, onSelect }: ExplorerCardProps) {
  const favorite = useUserStore(isFavoriteSelector(offer.id))
  const toggleFavorite = useUserStore((state) => state.toggleFavorite)
  const badge = offerBadge(offer.price, offer.discountPercentage)

  return (
    <article
      id={`offer-${offer.id}`}
      className={`explorer-card${selected ? ' is-selected' : ''}`}
      onMouseEnter={() => onSelect(offer.id)}
      onFocus={() => onSelect(offer.id)}
    >
      <div className="explorer-card-photo">
        <PhotoPlaceholder
          label={`Photo · ${offer.title}`}
          variant={variantOf(offer.category)}
          image={mainImageOf(offer)?.url}
        />
        {offer.distanceKm !== undefined && (
          <span className="explorer-card-distance">{formatDistance(offer.distanceKm)}</span>
        )}
        <button
          type="button"
          className="explorer-card-fav"
          aria-pressed={favorite}
          aria-label={`${favorite ? 'Retirer' : 'Ajouter'} ${offer.title} ${favorite ? 'des' : 'aux'} favoris`}
          onClick={() => toggleFavorite(offer.id)}
        >
          <Icon name="heart" />
        </button>
      </div>
      <div className="explorer-card-body">
        <h2>
          <Link to={`/offers/${offer.id}`}>{offer.title}</Link>
        </h2>
        <p>
          <Icon name="pin" /> {offer.merchant?.businessName ?? offer.quartier ?? offer.address}
        </p>
        <div className="explorer-card-foot">
          <strong>{formatAr(offer.price)}</strong>
          {offer.originalPrice !== null && offer.originalPrice > offer.price && (
            <del>{formatAr(offer.originalPrice)}</del>
          )}
          {badge !== null && <span className="explorer-card-badge">{badge}</span>}
        </div>
      </div>
    </article>
  )
}
