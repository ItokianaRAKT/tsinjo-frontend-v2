import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import explorationPage from '../assets/images/exploration_page.png'
import { LeafMark, PhotoPlaceholder } from '../components/figma/MakeUI'
import { OffersMapModal } from '../components/features/OffersMapModal'
import { Icon } from '../components/ui/Icon'
import { formatAr, offerBadge } from '../lib/format'
import { variantOf } from '../lib/makeVariants'
import {
  FoodCategorySchema,
  FOOD_CATEGORY_LABELS,
  FOOD_CATEGORY_VALUES,
  mainImageOf,
  type FoodCategory,
  type ListOffersParams,
  type Offer,
} from '../schemas/offer.schema'
import { listOffers } from '../services/offers.service'
import { ANTANANARIVO_CENTER, useFilterStore, useUserStore } from '../store'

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

/** Route `/explorer` : catalogue de la maquette, branché sur `GET /offers`. */
export function ExplorerPage() {
  const filters = useFilterStore()
  const favorites = useUserStore((state) => state.favorites)
  const toggleFavorite = useUserStore((state) => state.toggleFavorite)
  const [searchParams] = useSearchParams()
  const [offers, setOffers] = useState<Offer[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState(filters.query)
  const [categoryOpen, setCategoryOpen] = useState(false)
  const [mapOpen, setMapOpen] = useState(false)
  const categoryRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!categoryOpen) return
    const onPointerDown = (event: PointerEvent): void => {
      if (categoryRef.current?.contains(event.target as Node) !== true) setCategoryOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setCategoryOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [categoryOpen])

  // Lien profond depuis l'accueil (`?q=` ou `?category=`).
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
        setError(cause instanceof Error ? cause.message : 'Impossible de charger le catalogue.')
      })
    return () => {
      active = false
    }
  }, [filters])

  const loading = offers === null && error === null
  const hasFilters =
    filters.query.trim() !== '' || filters.category !== null || filters.lat !== null
  const all = offers ?? []
  const hasNext = all.length > filters.limit
  const list = all.slice(0, filters.limit)
  const lastPage = filters.page + (hasNext ? 1 : 0)

  const applySearch = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault()
    filters.setFilters({ query: search.trim() })
  }

  const locateMe = (): void => {
    const apply = (coords: { lat: number; lng: number }): void => filters.locate(coords)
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

  const toggleCategory = (category: FoodCategory | null): void => {
    filters.setFilters({ category })
    setCategoryOpen(false)
  }

  return (
    <div className="catalog-page">
      <section className="catalog-intro frame" id="catalog">
        <div>
          <h1>
            Découvrir <LeafMark />
          </h1>
          <p>
            Des produits alimentaires de qualité,
            <br />
            à prix réduits, pour une consommation responsable.
          </p>
        </div>
        <img
          className="catalog-intro-photo"
          src={explorationPage}
          alt="Produits alimentaires à découvrir près de chez vous"
        />
      </section>

      <section className="catalog-controls frame" aria-label="Recherche et filtres">
        <form className="search-field" role="search" onSubmit={applySearch}>
          <span aria-hidden="true"><Icon name="search" /></span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Rechercher un produit..."
            aria-label="Rechercher un produit"
          />
          <button type="submit" aria-label="Rechercher">
            <Icon name="search" />
          </button>
        </form>
        <div className="filter-buttons">
          <div className="category-filter" ref={categoryRef}>
            <button
              type="button"
              className="category-toggle"
              aria-expanded={categoryOpen}
              aria-pressed={filters.category !== null}
              aria-haspopup="menu"
              onClick={() => setCategoryOpen((open) => !open)}
            >
              {filters.category === null ? 'Toutes catégories' : FOOD_CATEGORY_LABELS[filters.category]}{' '}
              <Icon name="chev" />
            </button>
            {categoryOpen && (
              <div className="category-menu" role="menu" aria-label="Catégories">
                <button
                  type="button"
                  role="menuitem"
                  className={filters.category === null ? 'active' : ''}
                  onClick={() => toggleCategory(null)}
                >
                  Toutes catégories
                </button>
                {FOOD_CATEGORY_VALUES.map((category) => (
                  <button
                    type="button"
                    role="menuitem"
                    key={category}
                    className={filters.category === category ? 'active' : ''}
                    onClick={() => toggleCategory(category)}
                  >
                    {FOOD_CATEGORY_LABELS[category]}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button type="button" onClick={locateMe} aria-pressed={filters.lat !== null}>
            <Icon name="pin" /> Ma position <Icon name="chev" />
          </button>
          <button
            type="button"
            onClick={() =>
              filters.setFilters({ sortBy: filters.sortBy === 'price' ? 'default' : 'price' })
            }
            aria-pressed={filters.sortBy === 'price'}
          >
            <Icon name="filter" /> Prix <Icon name="chev" />
          </button>
        </div>
      </section>

      <section className="catalog-content frame">
        <p aria-live="polite">
          {loading ? 'Chargement…' : `${list.length} offre${list.length > 1 ? 's' : ''}`}
        </p>
        {error !== null && (
          <p role="alert" className="catalog-error">
            {error}
          </p>
        )}

        {!loading && list.length === 0 && error === null ? (
          <div className="empty-state">
            <span><Icon name="search" /></span>
            <h2>
              {hasFilters
                ? 'Aucun produit trouvé'
                : "Aucune offre n'est disponible pour le moment."}
            </h2>
            <p>
              {hasFilters
                ? 'Essayez une autre recherche ou parcourez une autre catégorie.'
                : 'Revenez bientôt : de nouvelles offres sont publiées chaque jour.'}
            </p>
            {hasFilters && (
              <button
                type="button"
                className="catalog-reset"
                onClick={() => {
                  setSearch('')
                  filters.resetFilters()
                }}
              >
                Réinitialiser les filtres
              </button>
            )}
          </div>
        ) : (
          <div className="catalog-grid">
            {list.map((offer) => {
              const favorite = favorites.includes(offer.id)
              const image = mainImageOf(offer)
              return (
                <article className="catalog-card" key={offer.id}>
                  <div className="catalog-photo">
                    {image !== null ? (
                      <img src={image.url} alt={offer.title} loading="lazy" />
                    ) : (
                      <PhotoPlaceholder
                        label={`Photo · ${offer.title}`}
                        variant={variantOf(offer.category)}
                      />
                    )}
                    {offerBadge(offer.price, offer.discountPercentage) !== null && (
                      <span className="save-tag">
                        {offerBadge(offer.price, offer.discountPercentage)}
                      </span>
                    )}
                    <button
                      type="button"
                      className="favorite"
                      aria-pressed={favorite}
                      aria-label={`${favorite ? 'Retirer' : 'Ajouter'} ${offer.title} ${
                        favorite ? 'des' : 'aux'
                      } favoris`}
                      onClick={() => toggleFavorite(offer.id)}
                    >
                      <Icon name="heart" />
                    </button>
                  </div>
                  <div className="catalog-card-info">
                    <Link className="catalog-card-detail" to={`/offers/${offer.id}`}>
                      <h2>{offer.title}</h2>
                      <p>
                        <Icon name="pin" /> {offer.quartier ?? offer.address}
                      </p>
                    </Link>
                    <div className="price">
                      <strong>{formatAr(offer.price)}</strong>
                      {offer.originalPrice !== null && offer.originalPrice > offer.price && (
                        <del>{formatAr(offer.originalPrice)}</del>
                      )}
                    </div>
                    <button
                      type="button"
                      className="map-link"
                      onClick={() => setMapOpen(true)}
                      aria-label={`Voir ${offer.title} sur la carte`}
                    >
                      <Icon name="pin" /> Voir la carte
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        )}

        {(hasNext || filters.page > 1) && (
          <nav className="pagination" aria-label="Pagination">
            <button
              type="button"
              aria-label="Page précédente"
              disabled={filters.page <= 1}
              onClick={() => filters.setFilters({ page: filters.page - 1 })}
            >
              <Icon name="chevron-left" />
            </button>
            {Array.from({ length: lastPage }, (_, index) => index + 1).map((page) => (
              <button
                type="button"
                key={page}
                className={filters.page === page ? 'active' : ''}
                aria-current={filters.page === page ? 'page' : undefined}
                onClick={() => filters.setFilters({ page })}
              >
                {page}
              </button>
            ))}
            <button
              type="button"
              aria-label="Page suivante"
              disabled={!hasNext}
              onClick={() => filters.setFilters({ page: filters.page + 1 })}
            >
              <Icon name="chevron-right" />
            </button>
          </nav>
        )}
      </section>

      {mapOpen && <OffersMapModal offers={list} onClose={() => setMapOpen(false)} />}
    </div>
  )
}
