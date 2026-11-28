import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../ui/Icon'
import { formatAr } from '../../lib/format'
import {
  FOOD_CATEGORY_LABELS,
  mainImageOf,
  type Offer,
} from '../../schemas/offer.schema'
import { getOffer } from '../../services/offers.service'
import { useUserStore } from '../../store'

/** Favoris persistés localement, résolus via `GET /offers/:id`. */
export function FavoriteOffersList() {
  const favorites = useUserStore((state) => state.favorites)
  const toggleFavorite = useUserStore((state) => state.toggleFavorite)
  const [offers, setOffers] = useState<Offer[]>([])

  useEffect(() => {
    let active = true
    Promise.all(favorites.map((id) => getOffer(id).catch(() => null)))
      .then((results) => {
        if (active) setOffers(results.filter((offer): offer is Offer => offer !== null))
      })
      .catch(() => {
        if (active) setOffers([])
      })
    return () => {
      active = false
    }
  }, [favorites])

  return (
    <section className="section stack">
      <h2>Vos favoris</h2>

      {offers.length === 0 ? (
        <div className="panel stack justify-items-start">
          <h3>Aucun favori</h3>
          <p className="meta-list">Touchez une offre pour la retrouver ici.</p>
          <Link to="/explorer" className="button button--outline">
            Explorer les offres <Icon name="arrow" />
          </Link>
        </div>
      ) : (
        <ul className="stack">
          {offers.map((offer) => {
            const image = mainImageOf(offer)
            return (
              <li
                key={offer.id}
                className="panel grid grid-cols-[4.5rem_1fr] items-center gap-5 md:grid-cols-[5rem_1fr_auto]"
              >
                {image === null ? (
                  <div className="grid h-20 w-20 place-items-center rounded-2xl bg-[var(--cream-2)] text-center text-xs">
                    {FOOD_CATEGORY_LABELS[offer.category]}
                  </div>
                ) : (
                  <img
                    src={image.url}
                    alt={offer.title}
                    className="h-20 w-20 rounded-2xl object-cover"
                  />
                )}
                <div className="min-w-0">
                  <h3>{offer.title}</h3>
                  <p className="meta-list">
                    {formatAr(offer.price)} · {offer.quartier ?? offer.address}
                  </p>
                </div>
                <div className="meta-list md:justify-end">
                  <Link to={`/offers/${offer.id}`} className="button">
                    Voir l’offre <Icon name="arrow" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(offer.id)}
                    className="button button--outline"
                  >
                    Retirer
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
