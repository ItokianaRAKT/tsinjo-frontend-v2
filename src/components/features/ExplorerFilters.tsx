import { useState, type FormEvent } from 'react'
import {
  FOOD_CATEGORY_LABELS,
  FOOD_CATEGORY_VALUES,
  OfferSortSchema,
  type OfferSort,
} from '../../schemas/offer.schema'
import { ANTANANARIVO_CENTER, useFilterStore } from '../../store'
import { Icon } from '../ui/Icon'

const SORT_LABELS: Record<OfferSort, string> = {
  default: 'Pertinence',
  distance: 'Distance',
  dlc: 'DLC la plus proche',
}

const chipClass = (active: boolean): string =>
  [
    'cursor-pointer rounded-full border-0 px-4 py-2 text-sm font-medium',
    active
      ? 'bg-ink text-paper'
      : 'bg-transparent text-ink shadow-[inset_0_0_0_1.5px_var(--color-line)] hover:shadow-[inset_0_0_0_1.5px_var(--color-ink)]',
  ].join(' ')

const selectClass =
  'cursor-pointer appearance-none border-0 border-b-[1.5px] border-ink bg-transparent py-1 pl-1 pr-7'

/** Filtres du catalogue : recherche, catégorie, quartier, tri et GPS. */
export function ExplorerFilters() {
  const { query, category, quartier, onlyFree, lat, maxDistanceKm, sortBy, setFilters, locate, resetFilters } =
    useFilterStore()

  const [search, setSearch] = useState(query)
  const [place, setPlace] = useState(quartier)
  const [locating, setLocating] = useState(false)

  const applySearch = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault()
    setFilters({ query: search.trim(), quartier: place.trim() })
  }

  const handleLocate = (): void => {
    setLocating(true)
    const apply = (coords: { lat: number; lng: number }): void => {
      locate(coords)
      setLocating(false)
    }
    if (!('geolocation' in navigator)) {
      apply(ANTANANARIVO_CENTER)
      return
    }
    navigator.geolocation.getCurrentPosition(
      (position) => apply({ lat: position.coords.latitude, lng: position.coords.longitude }),
      () => apply(ANTANANARIVO_CENTER),
      { timeout: 8000 },
    )
  }

  const handleReset = (): void => {
    resetFilters()
    setSearch('')
    setPlace('')
  }

  return (
    <>
      <form
        role="search"
        onSubmit={applySearch}
        className="flex flex-wrap items-center gap-3 rounded-full bg-search py-1 pl-5 pr-1 shadow-[0_0_0_1px_var(--color-line)] focus-within:shadow-[0_0_0_2px_var(--color-leaf)]"
      >
        <Icon name="search" className="text-ink-2" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Rechercher un produit…"
          aria-label="Rechercher un produit"
          className="min-w-[8rem] flex-1 border-0 bg-transparent py-2 text-ink placeholder:text-ink-2 focus:outline-none"
        />
        <input
          type="search"
          value={place}
          onChange={(event) => setPlace(event.target.value)}
          placeholder="Quartier…"
          aria-label="Filtrer par quartier"
          className="w-[8rem] border-0 bg-transparent py-2 text-ink placeholder:text-ink-2 focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Lancer la recherche"
          className="grid h-[2.9rem] w-[2.9rem] cursor-pointer place-items-center rounded-full border-0 bg-ink text-paper"
        >
          <Icon name="arrow" />
        </button>
      </form>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
        <div className="relative inline-flex items-center">
          <select
            aria-label="Trier les offres"
            value={sortBy}
            onChange={(event) => {
              const parsed = OfferSortSchema.safeParse(event.target.value)
              if (!parsed.success) return
              // `sortBy=distance` exige lat/lng côté backend.
              if (parsed.data === 'distance' && lat === null) locate(ANTANANARIVO_CENTER)
              else setFilters({ sortBy: parsed.data })
            }}
            className={selectClass}
          >
            {(Object.keys(SORT_LABELS) as OfferSort[]).map((option) => (
              <option key={option} value={option}>
                {SORT_LABELS[option]}
              </option>
            ))}
          </select>
          <Icon name="chev" className="pointer-events-none absolute right-1" />
        </div>

        <button
          type="button"
          onClick={handleLocate}
          aria-pressed={lat !== null}
          className={chipClass(lat !== null)}
        >
          <Icon name="pin" className="mr-1 inline" />
          {locating ? 'Localisation…' : 'Autour de moi'}
        </button>

        {lat !== null && (
          <div className="relative inline-flex items-center">
            <select
              aria-label="Rayon maximum"
              value={maxDistanceKm ?? ''}
              onChange={(event) =>
                setFilters({
                  maxDistanceKm: event.target.value === '' ? null : Number(event.target.value),
                })
              }
              className={selectClass}
            >
              <option value="">Toutes distances</option>
              {[1, 5, 10, 25].map((km) => (
                <option key={km} value={km}>
                  Moins de {km} km
                </option>
              ))}
            </select>
            <Icon name="chev" className="pointer-events-none absolute right-1" />
          </div>
        )}

        <button
          type="button"
          aria-pressed={onlyFree}
          onClick={() => setFilters({ onlyFree: !onlyFree })}
          className={chipClass(onlyFree)}
        >
          Gratuit
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="cursor-pointer border-0 bg-transparent text-sm text-ink-2 underline"
        >
          Effacer les filtres
        </button>
      </div>

      <div role="group" aria-label="Filtrer par catégorie" className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={category === null}
          onClick={() => setFilters({ category: null })}
          className={chipClass(category === null)}
        >
          Tout
        </button>
        {FOOD_CATEGORY_VALUES.map((value) => {
          const active = category === value
          return (
            <button
              key={value}
              type="button"
              aria-pressed={active}
              onClick={() => setFilters({ category: active ? null : value })}
              className={chipClass(active)}
            >
              {FOOD_CATEGORY_LABELS[value]}
            </button>
          )
        })}
      </div>
    </>
  )
}
