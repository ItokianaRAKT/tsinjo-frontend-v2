import { useState } from 'react'
import { OfferSortSchema, type Offer, type OfferSort } from '../../../schemas/offer.schema'
import { useFilterStore } from '../../../store'
import { Icon } from '../../ui/Icon'
import { OffersMap } from '../OffersMap'
import { ExplorerCard } from './ExplorerCard'
import { ExplorerPagination } from './ExplorerPagination'

const SORTS: readonly { value: OfferSort; label: string; needsLocation?: boolean }[] = [
  { value: 'default', label: 'Plus récentes' },
  { value: 'distance', label: 'Plus proches', needsLocation: true },
  { value: 'price', label: 'Prix croissant' },
  { value: 'dlc', label: 'Date limite' },
]

interface ExplorerResultsProps {
  offers: Offer[]
  loading: boolean
  error: string | null
  hasNext: boolean
  hasFilters: boolean
  onReset: () => void
}

/** Carte Leaflet + liste synchronisées : le pin actif suit la carte survolée, et inversement. */
export function ExplorerResults({ offers, loading, error, hasNext, hasFilters, onReset }: ExplorerResultsProps) {
  const filters = useFilterStore()
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const selectFromMap = (id: string): void => {
    setSelectedId(id)
    document.getElementById(`offer-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }

  return (
    <div className="explorer-results">
      <div className="explorer-map">
        <OffersMap offers={offers} selectedId={selectedId} onSelect={selectFromMap} className="explorer-map-canvas" />
        {loading && <p className="explorer-map-status">Chargement de la carte…</p>}
      </div>

      <div className="explorer-toolbar">
        <p aria-live="polite">
          {loading ? 'Chargement…' : `${offers.length} offre${offers.length > 1 ? 's' : ''} trouvée${offers.length > 1 ? 's' : ''}`}
        </p>
        <label>
          Trier par :
          <select
            value={filters.sortBy}
            onChange={(event) => filters.setFilters({ sortBy: OfferSortSchema.parse(event.target.value) })}
          >
            {SORTS.map((sort) => (
              <option key={sort.value} value={sort.value} disabled={sort.needsLocation === true && filters.lat === null}>
                {sort.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error !== null && (
        <p role="alert" className="explorer-error">
          {error}
        </p>
      )}

      {!loading && offers.length === 0 && error === null ? (
        <div className="explorer-empty">
          <Icon name="search" />
          <h2>{hasFilters ? 'Aucun produit trouvé' : 'Aucune offre disponible pour le moment.'}</h2>
          <p>
            {hasFilters
              ? 'Essayez une autre recherche ou une autre catégorie.'
              : 'Revenez bientôt : de nouvelles offres sont publiées chaque jour.'}
          </p>
          {hasFilters && (
            <button type="button" className="button button--outline" onClick={onReset}>
              <span>Réinitialiser les filtres</span>
            </button>
          )}
        </div>
      ) : (
        <div className="explorer-grid">
          {offers.map((offer) => (
            <ExplorerCard key={offer.id} offer={offer} selected={offer.id === selectedId} onSelect={setSelectedId} />
          ))}
        </div>
      )}

      <ExplorerPagination page={filters.page} hasNext={hasNext} onPage={(page) => filters.setFilters({ page })} />
    </div>
  )
}
