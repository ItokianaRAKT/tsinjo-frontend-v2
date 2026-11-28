import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatAr } from '../../lib/format'
import {
  FOOD_CATEGORY_LABELS,
  mainImageOf,
  type Offer,
} from '../../schemas/offer.schema'
import { getOffer } from '../../services/offers.service'
import { useUserStore } from '../../store'

const PRIMARY_BUTTON =
  'inline-flex items-center gap-2 rounded-full bg-ink px-4 py-[0.45rem] text-[0.88rem] font-semibold text-paper no-underline transition-colors hover:bg-leaf'
const GHOST_BUTTON =
  'cursor-pointer rounded-full border-0 bg-transparent px-4 py-[0.45rem] text-[0.88rem] font-semibold text-ink shadow-[inset_0_0_0_1.5px_var(--color-ink)] hover:bg-ink hover:text-paper'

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
    <section>
      <h2 className="text-h2">Vos favoris</h2>
      <span aria-hidden="true" className="mt-3 mb-6 block h-[3px] w-10 bg-lime" />

      {offers.length === 0 ? (
        <div className="grid justify-items-start gap-3">
          <h3>Aucun favori</h3>
          <p className="text-ink-2">Touchez une offre pour la retrouver ici.</p>
          <Link to="/explorer" className={GHOST_BUTTON}>
            Explorer les offres
          </Link>
        </div>
      ) : (
        <ul className="grid">
          {offers.map((offer) => {
            const image = mainImageOf(offer)
            return (
              <li
                key={offer.id}
                className="grid grid-cols-[4.5rem_1fr] items-center gap-x-5 gap-y-4 border-b border-line py-[1.3rem] md:grid-cols-[5rem_1fr_auto]"
              >
                {image === null ? (
                  <div className="grid h-[4.5rem] w-[4.5rem] place-items-center bg-paper-2 text-center text-xs">
                    {FOOD_CATEGORY_LABELS[offer.category]}
                  </div>
                ) : (
                  <img
                    src={image.url}
                    alt={offer.title}
                    className="h-[4.5rem] w-[4.5rem] object-cover"
                  />
                )}
                <div className="min-w-0">
                  <h3>{offer.title}</h3>
                  <p className="mt-1 text-sm text-ink-2">
                    {formatAr(offer.price)} · {offer.quartier ?? offer.address}
                  </p>
                </div>
                <div className="col-span-2 flex flex-wrap gap-2.5 md:col-span-1 md:justify-end">
                  <Link to={`/offers/${offer.id}`} className={PRIMARY_BUTTON}>
                    Voir l’offre
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(offer.id)}
                    className={GHOST_BUTTON}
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
