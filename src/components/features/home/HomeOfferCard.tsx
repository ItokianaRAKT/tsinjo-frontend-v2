import { Link } from 'react-router-dom'
import { formatAr, offerBadge } from '../../../lib/format'
import { variantOf } from '../../../lib/makeVariants'
import { mainImageOf, type Offer } from '../../../schemas/offer.schema'
import { isFavoriteSelector, useUserStore } from '../../../store'
import { PhotoPlaceholder } from '../../figma/MakeUI'
import { Icon } from '../../ui/Icon'

/** Carte d'offre de l'accueil : le titre porte le lien, le cœur reste un bouton distinct. */
export function HomeOfferCard({ offer }: { offer: Offer }) {
  const favorite = useUserStore(isFavoriteSelector(offer.id))
  const toggleFavorite = useUserStore((state) => state.toggleFavorite)
  const badge = offerBadge(offer.price, offer.discountPercentage)

  return (
    <article className="home-offer">
      <div className="home-offer-photo">
        <PhotoPlaceholder
          label={`Photo · ${offer.title}`}
          variant={variantOf(offer.category)}
          image={mainImageOf(offer)?.url}
        />
        {badge !== null && <span className="home-offer-badge">{badge}</span>}
        <button
          type="button"
          className="home-offer-fav"
          aria-pressed={favorite}
          aria-label={`${favorite ? 'Retirer' : 'Ajouter'} ${offer.title} ${favorite ? 'des' : 'aux'} favoris`}
          onClick={() => toggleFavorite(offer.id)}
        >
          <Icon name="heart" />
        </button>
      </div>
      <div className="home-offer-body">
        <h3>
          <Link to={`/offers/${offer.id}`}>{offer.title}</Link>
        </h3>
        <p>
          <Icon name="pin" /> {offer.quartier ?? offer.address}
        </p>
        <p className="home-offer-price">
          <strong>{formatAr(offer.price)}</strong>
          {offer.originalPrice !== null && offer.originalPrice > offer.price && (
            <del>{formatAr(offer.originalPrice)}</del>
          )}
        </p>
      </div>
    </article>
  )
}
