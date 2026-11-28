import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { BasketCard } from '../components/features/BasketCard'
import { ExplorerFilters } from '../components/features/ExplorerFilters'
import { OffersMap } from '../components/features/OffersMap'
import { FoodCategorySchema, type ListOffersParams, type Offer } from '../schemas/offer.schema'
import { listOffers } from '../services/offers.service'
import { useFilterStore, type FilterState } from '../store'

/** Traduit l'état des filtres en query params de `GET /offers`. */
function toParams(filters: FilterState): ListOffersParams {
  return {
    category: filters.category ?? undefined,
    quartier: filters.quartier || undefined,
    q: filters.query || undefined,
    onlyFree: filters.onlyFree || undefined,
    lat: filters.lat ?? undefined,
    lng: filters.lng ?? undefined,
    maxDistanceKm: filters.maxDistanceKm ?? undefined,
    sortBy: filters.sortBy,
    page: filters.page,
    limit: filters.limit,
  }
}

/** Route `/explorer` : catalogue backend, filtres et bascule liste / carte. */
export function ExplorerPage() {
  const filters = useFilterStore()
  const [searchParams] = useSearchParams()
  const [offers, setOffers] = useState<Offer[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [view, setView] = useState<'list' | 'map'>('list')

  // Lien profond depuis l'accueil (`?q=`) ou une catégorie (`?category=`).
  useEffect(() => {
    const query = searchParams.get('q')
    const category = FoodCategorySchema.safeParse(
      searchParams.get('category') ?? searchParams.get('cat'),
    )
    if (query === null && !category.success) return
    useFilterStore.getState().setFilters({
      ...(query !== null ? { query } : {}),
      ...(category.success ? { category: category.data } : {}),
    })
  }, [searchParams])

  useEffect(() => {
    let active = true
    listOffers(toParams(filters))
      .then((data) => {
        if (!active) return
        setError(null)
        setOffers(data)
      })
      .catch((cause: unknown) => {
        if (!active) return
        setError(
          cause instanceof Error ? cause.message : 'Impossible de charger le catalogue.',
        )
      })
    return () => {
      active = false
    }
  }, [filters])

  const params = useMemo(() => toParams(filters), [filters])
  const loading = offers === null && error === null
  const list = offers ?? []

  return (
    <section className="px-pad pb-16 pt-10">
      <header>
        <p className="text-[0.82rem] font-semibold uppercase tracking-[0.08em] text-leaf">
          Explorer
        </p>
        <h1 className="mt-3 max-w-[18ch] text-[clamp(2.4rem,6vw,4.2rem)]">
          Ce qui se partage près de vous
        </h1>
      </header>

      <div className="mt-8">
        <ExplorerFilters />
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <p className="text-ink-2" aria-live="polite">
          {loading ? 'Chargement…' : `${list.length} offre${list.length > 1 ? 's' : ''}`}
        </p>
        <div role="group" aria-label="Affichage" className="flex gap-2">
          <ViewButton active={view === 'list'} onClick={() => setView('list')}>
            Liste
          </ViewButton>
          <ViewButton active={view === 'map'} onClick={() => setView('map')}>
            Carte
          </ViewButton>
        </div>
      </div>

      {error !== null && (
        <p role="alert" className="mt-6 font-semibold text-warn">
          {error}
        </p>
      )}

      {view === 'map' ? (
        <div className="mt-6">
          <OffersMap offers={list} />
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((offer) => (
            <BasketCard key={offer.id} offer={offer} />
          ))}
        </div>
      )}

      {!loading && list.length === 0 && error === null && (
        <p className="mt-6 max-w-[46ch] text-ink-2">
          Rien ne correspond à cette recherche. Essayez un autre mot, un autre quartier, ou
          retirez un filtre.
        </p>
      )}

      <div className="mt-10 flex gap-3">
        {(params.page ?? 1) > 1 && (
          <button
            type="button"
            onClick={() => filters.setFilters({ page: (params.page ?? 1) - 1 })}
            className="cursor-pointer rounded-full border-0 bg-transparent px-6 py-3 font-semibold text-ink shadow-[inset_0_0_0_1.5px_var(--color-ink)] hover:bg-ink hover:text-paper"
          >
            Précédent
          </button>
        )}
        {list.length === params.limit && (
          <button
            type="button"
            onClick={() => filters.setFilters({ page: (params.page ?? 1) + 1 })}
            className="cursor-pointer rounded-full border-0 bg-ink px-6 py-3 font-semibold text-paper"
          >
            Page suivante
          </button>
        )}
      </div>
    </section>
  )
}

interface ViewButtonProps {
  active: boolean
  onClick: () => void
  children: string
}

/** Bascule Liste / Carte, utilisable au pouce comme à la souris. */
function ViewButton({ active, onClick, children }: ViewButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`cursor-pointer rounded-full border-0 px-4 py-2 text-sm font-medium ${
        active ? 'bg-ink text-paper' : 'bg-paper-2 text-ink'
      }`}
    >
      {children}
    </button>
  )
}
