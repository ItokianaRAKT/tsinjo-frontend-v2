import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BasketCard } from '../components/features/BasketCard'
import { Icon } from '../components/ui/Icon'
import {
  FOOD_CATEGORY_LABELS,
  FOOD_CATEGORY_VALUES,
  mainImageOf,
  type Offer,
} from '../schemas/offer.schema'
import { listOffers } from '../services/offers.service'

const EYEBROW_CLASS = 'text-[0.82rem] font-semibold uppercase tracking-[0.08em]'

const STEPS: readonly { title: string; text: string }[] = [
  {
    title: 'Repérez',
    text: 'Commerçants et producteurs publient leurs surplus, avec un prix réduit et une heure limite.',
  },
  {
    title: 'Réservez',
    text: 'Choisissez la quantité et votre heure de passage : le produit est mis de côté à votre nom.',
  },
  {
    title: 'Récupérez',
    text: 'Passez au point de vente et validez la récupération des deux côtés.',
  },
]

/** Route `/` : accueil alimenté par `GET /offers`, sans donnée simulée. */
export function HomePage() {
  const navigate = useNavigate()
  const [offers, setOffers] = useState<Offer[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    listOffers({ limit: 3 })
      .then((data) => {
        if (active) {
          setOffers(data)
          setError(null)
        }
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Offres indisponibles.')
      })
    return () => {
      active = false
    }
  }, [])

  const handleSearch = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault()
    const raw = new FormData(event.currentTarget).get('q')
    const query = typeof raw === 'string' ? raw.trim() : ''
    navigate(query === '' ? '/explorer' : `/explorer?q=${encodeURIComponent(query)}`)
  }

  const heroImage = offers[0] === undefined ? null : mainImageOf(offers[0])

  return (
    <>
      <section className="grid items-center gap-10 px-pad pt-8 lg:grid-cols-[1.05fr_1fr]">
        <div className="grid gap-6">
          <p className={`${EYEBROW_CLASS} text-leaf`}>Donner une seconde chance</p>
          <h1>Moins de gaspillage. Plus de partage.</h1>
          <p className="max-w-[30ch] text-[1.2rem]">
            Tsinjo vous connecte avec des offres locales pour sauver des produits encore bons.
          </p>

          <form
            role="search"
            onSubmit={handleSearch}
            className="flex max-w-[32rem] items-center gap-3 rounded-full bg-search py-1 pl-5 pr-1 shadow-[0_0_0_1px_var(--color-line)] focus-within:shadow-[0_0_0_2px_var(--color-leaf)]"
          >
            <Icon name="search" className="text-ink-2" />
            <input
              type="search"
              name="q"
              placeholder="Rechercher un produit…"
              aria-label="Rechercher un produit"
              className="min-w-0 flex-1 border-0 bg-transparent py-2 text-ink placeholder:text-ink-2 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Lancer la recherche"
              className="grid h-[2.9rem] w-[2.9rem] cursor-pointer place-items-center rounded-full border-0 bg-ink text-paper"
            >
              <Icon name="arrow" />
            </button>
          </form>

          <div>
            <p className="text-[0.85rem] font-semibold uppercase tracking-[0.06em]">Catégories</p>
            <div className="mt-3 flex flex-wrap gap-3">
              {FOOD_CATEGORY_VALUES.map((category) => (
                <Link
                  key={category}
                  to={`/explorer?cat=${category}`}
                  className="rounded-full bg-paper-2 px-3 py-1 text-sm no-underline"
                >
                  {FOOD_CATEGORY_LABELS[category]}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {heroImage === null ? (
          <div className="grid aspect-[4/3.2] place-items-center rounded-[2rem_0.6rem_2rem_0.6rem] bg-paper-2 text-ink-2 lg:min-h-[30rem]">
            Les offres arrivent…
          </div>
        ) : (
          <img
            src={heroImage.url}
            alt={offers[0]?.title ?? ''}
            className="aspect-[4/3.2] w-full rounded-[2rem_0.6rem_2rem_0.6rem] object-cover lg:min-h-[30rem]"
          />
        )}
      </section>

      <section className="px-pad py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="after:mt-3 after:block after:h-[3px] after:w-10 after:bg-lime">
            Offres à ne pas manquer
          </h2>
          <Link
            to="/explorer"
            className="inline-flex items-center gap-2 font-medium underline underline-offset-[5px]"
          >
            Voir toutes les offres
            <Icon name="arrow" />
          </Link>
        </div>
        {error !== null && (
          <p role="alert" className="mt-4 font-semibold text-warn">
            {error}
          </p>
        )}
        <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {offers.map((offer) => (
            <BasketCard key={offer.id} offer={offer} />
          ))}
        </div>
      </section>

      <section className="bg-ink px-pad py-16 text-paper">
        <p className={`${EYEBROW_CLASS} text-lime`}>Comment ça marche</p>
        <h2 className="mt-3 max-w-[16ch]">Trois gestes, un panier sauvé.</h2>
        <ol className="mt-10 grid gap-9 md:grid-cols-3 md:gap-16">
          {STEPS.map((step, index) => (
            <li key={step.title} className="grid grid-cols-[3.5rem_1fr] gap-4">
              <span aria-hidden="true" className="font-serif text-[3.2rem] leading-[0.9] text-lime">
                {index + 1}
              </span>
              <div>
                <h3>{step.title}</h3>
                <p className="mt-2 max-w-[34ch] text-mint">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="px-pad py-16">
        <h2 className="max-w-[14ch]">Ce que nous avons déjà sauvé</h2>
        <p className="mt-6 max-w-[52ch] text-[1.1rem]">
          Chaque réservation confirmée des deux côtés compte. Retrouvez votre impact dans votre
          profil.
        </p>
      </section>
    </>
  )
}
