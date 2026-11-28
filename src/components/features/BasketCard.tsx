import { Link } from 'react-router-dom'
import { formatAr, formatDateTime, formatDistance } from '../../lib/format'
import { useUserStore } from '../../store'
import { Icon } from '../ui/Icon'
import {
  FOOD_CATEGORY_LABELS,
  mainImageOf,
  type Offer,
} from '../../schemas/offer.schema'

const META_CLASS = 'flex flex-wrap gap-x-4 gap-y-1 text-[0.88rem] text-ink-2'

/** Carte catalogue d'une offre backend : photo, prix, DLC et distance. */
export function BasketCard({ offer }: { offer: Offer }) {
  const favorite = useUserStore((state) => state.favorites.includes(offer.id))
  const toggleFavorite = useUserStore((state) => state.toggleFavorite)
  const image = mainImageOf(offer)
  const merchant = offer.merchant
  const discount = merchant === null ? null : offer.discountPercentage
  const rating =
    merchant !== null && merchant.reviewCount > 0
      ? `★ ${merchant.averageRating.toFixed(1)} (${merchant.reviewCount})`
      : null

  return (
    <article className="group relative grid gap-[0.9rem]">
      <button
        type="button"
        aria-pressed={favorite}
        aria-label={`${favorite ? 'Retirer' : 'Ajouter'} ${offer.title} ${
          favorite ? 'des' : 'aux'
        } favoris`}
        onClick={() => toggleFavorite(offer.id)}
        className={`absolute right-2 top-2 z-20 grid h-[2.6rem] w-[2.6rem] cursor-pointer place-items-center rounded-full border-0 ${
          favorite ? 'bg-ink text-lime' : 'bg-paper text-ink'
        }`}
      >
        <Icon name="heart" style={favorite ? { fill: 'currentColor' } : undefined} />
      </button>
      {discount !== null && (
        <span className="absolute left-3 top-3 z-10 rounded-full bg-lime px-3 py-1 text-[0.82rem] font-semibold text-ink">
          -{discount}%
        </span>
      )}

      <Link
        to={`/offers/${offer.id}`}
        aria-label={`Voir le détail de ${offer.title}`}
        className="block overflow-hidden rounded-[2rem_0.6rem_2rem_0.6rem]"
      >
        {image !== null ? (
          <img
            src={image.url}
            alt={offer.title}
            loading="lazy"
            className="aspect-[4/3.2] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="grid aspect-[4/3.2] place-items-center bg-paper-2 px-4 text-center text-ink-2">
            {FOOD_CATEGORY_LABELS[offer.category]}
          </div>
        )}
      </Link>

      <div>
        <p className="text-[0.78rem] font-semibold uppercase tracking-[0.08em] text-leaf">
          {FOOD_CATEGORY_LABELS[offer.category]}
        </p>
        <h3 className="mt-1">
          <Link to={`/offers/${offer.id}`} className="text-ink no-underline">
            {offer.title}
          </Link>
        </h3>
      </div>

      <div className="flex flex-wrap items-baseline gap-x-3">
        <b className="font-serif text-[1.5rem]">
          {offer.price === 0 ? 'Gratuit' : formatAr(offer.price)}
        </b>
        {offer.originalPrice !== null && offer.originalPrice > offer.price && (
          <s className="text-[0.95rem] text-ink-2">{formatAr(offer.originalPrice)}</s>
        )}
      </div>

      <div className={META_CLASS}>
        <span>{offer.quartier ?? offer.address}</span>
        <span>{offer.quantityAvailable} disponible(s)</span>
        {offer.distanceKm !== undefined && <span>{formatDistance(offer.distanceKm)}</span>}
        {rating !== null && <span>{rating}</span>}
      </div>

      <div className={META_CLASS}>
        <span>DLC : {formatDateTime(offer.expirationDate)}</span>
        <span>Retrait avant : {formatDateTime(offer.pickupDeadline)}</span>
      </div>
    </article>
  )
}
