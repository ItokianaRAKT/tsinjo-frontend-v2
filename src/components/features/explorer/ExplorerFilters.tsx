import { useState } from 'react'
import { FOOD_CATEGORY_LABELS, FOOD_CATEGORY_VALUES } from '../../../schemas/offer.schema'
import { ANTANANARIVO_CENTER, useFilterStore } from '../../../store'
import { Icon } from '../../ui/Icon'

const RADII = [2, 5, 10, 20] as const

/** Panneau de filtres latéral ; replié derrière un bouton sur mobile. */
export function ExplorerFilters({ onReset }: { onReset: () => void }) {
  const filters = useFilterStore()
  const [open, setOpen] = useState(false)
  const located = filters.lat !== null

  const locateMe = (): void => {
    if (!('geolocation' in navigator)) {
      filters.locate(ANTANANARIVO_CENTER)
      return
    }
    navigator.geolocation.getCurrentPosition(
      (position) =>
        filters.locate({ lat: position.coords.latitude, lng: position.coords.longitude }),
      () => filters.locate(ANTANANARIVO_CENTER),
      { timeout: 8000 },
    )
  }

  return (
    <aside className={`explorer-filters${open ? ' is-open' : ''}`} aria-label="Filtres">
      <button
        type="button"
        className="explorer-filters-toggle"
        aria-expanded={open}
        aria-controls="explorer-filters-panel"
        onClick={() => setOpen((value) => !value)}
      >
        <Icon name="filter" /> Filtres <Icon name="chev" />
      </button>
      <div className="explorer-filters-panel" id="explorer-filters-panel">
        <h2>Filtres</h2>

        <fieldset>
          <legend>À proximité de</legend>
          <button type="button" className="explorer-locate" onClick={locateMe} aria-pressed={located}>
            <Icon name="pin" /> {located ? 'Votre position' : 'Utiliser ma position'}
          </button>
          <label className="explorer-select">
            <span className="sr-only">Rayon de recherche</span>
            <select
              value={filters.maxDistanceKm ?? ''}
              disabled={!located}
              onChange={(event) =>
                filters.setFilters({
                  maxDistanceKm: event.target.value === '' ? null : Number(event.target.value),
                })
              }
            >
              <option value="">Toutes distances</option>
              {RADII.map((km) => (
                <option value={km} key={km}>
                  Dans un rayon de {km} km
                </option>
              ))}
            </select>
          </label>
        </fieldset>

        <fieldset>
          <legend>Catégories</legend>
          <div className="explorer-categories">
            {[null, ...FOOD_CATEGORY_VALUES].map((category) => (
              <label key={category ?? 'all'}>
                <input
                  type="radio"
                  name="category"
                  checked={filters.category === category}
                  onChange={() => filters.setFilters({ category })}
                />
                {category === null ? 'Toutes catégories' : FOOD_CATEGORY_LABELS[category]}
              </label>
            ))}
          </div>
        </fieldset>

        <button type="button" className="button button--outline explorer-reset" onClick={onReset}>
          <span>Réinitialiser les filtres</span>
        </button>
      </div>
    </aside>
  )
}
