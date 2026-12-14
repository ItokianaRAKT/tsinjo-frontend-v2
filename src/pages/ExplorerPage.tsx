import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ExplorerFilters } from '../components/features/explorer/ExplorerFilters'
import { ExplorerHero } from '../components/features/explorer/ExplorerHero'
import { ExplorerResults } from '../components/features/explorer/ExplorerResults'
import { FoodCategorySchema, type ListOffersParams, type Offer } from '../schemas/offer.schema'
import { listOffers } from '../services/offers.service'
import { useFilterStore } from '../store'

/** Traduit l'état des filtres en query params de `GET /offers`. */
function toParams(filters: ReturnType<typeof useFilterStore.getState>): ListOffersParams {
  return {
    category: filters.category ?? undefined,
    quartier: filters.quartier || undefined,
    q: filters.query || undefined,
    lat: filters.lat ?? undefined,
    lng: filters.lng ?? undefined,
    maxDistanceKm: filters.maxDistanceKm ?? undefined,
    sortBy: filters.sortBy,
    page: filters.page,
    // Un élément supplémentaire permet de détecter la page suivante sans compter côté API.
    limit: filters.limit + 1,
  }
}

/** Route `/explorer` : catalogue + carte Leaflet, branchés sur `GET /offers`. */
export function ExplorerPage() {
  const filters = useFilterStore()
  const [searchParams] = useSearchParams()
  const [offers, setOffers] = useState<Offer[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [resets, setResets] = useState(0)

  // Lien profond (`?q=` ou `?category=`).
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
        if (active) setError(cause instanceof Error ? cause.message : 'Impossible de charger le catalogue.')
      })
    return () => {
      active = false
    }
  }, [filters])

  const all = offers ?? []
  const reset = (): void => {
    filters.resetFilters()
    setResets((count) => count + 1)
  }

  return (
    <div className="explorer-page">
      <ExplorerHero key={resets} />
      <div className="explorer-body frame">
        <ExplorerFilters onReset={reset} />
        <ExplorerResults
          offers={all.slice(0, filters.limit)}
          loading={offers === null && error === null}
          error={error}
          hasNext={all.length > filters.limit}
          hasFilters={filters.query.trim() !== '' || filters.category !== null || filters.lat !== null}
          onReset={reset}
        />
      </div>
    </div>
  )
}
