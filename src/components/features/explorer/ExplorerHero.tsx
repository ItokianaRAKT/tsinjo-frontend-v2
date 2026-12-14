import { useState, type FormEvent } from 'react'
import heroPhoto from '../../../assets/images/explorer_hero_carrots.jpg'
import { useFilterStore } from '../../../store'
import { LeafMark } from '../../figma/MakeUI'
import { Icon } from '../../ui/Icon'

/** Hero du catalogue : titre éditorial, recherche plein texte, photo à bord organique. */
export function ExplorerHero() {
  const query = useFilterStore((state) => state.query)
  const setFilters = useFilterStore((state) => state.setFilters)
  const [search, setSearch] = useState(query)

  const submit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault()
    setFilters({ query: search.trim() })
  }

  return (
    <section className="explorer-hero">
      <div className="explorer-hero-copy frame">
        <h1>
          Explorer les offres <em>près de vous</em>
          <LeafMark />
        </h1>
        <p>Découvrez des produits frais et locaux, tout en luttant contre le gaspillage alimentaire.</p>
        <form className="explorer-search" role="search" onSubmit={submit}>
          <Icon name="search" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Rechercher un produit, un commerçant…"
            aria-label="Rechercher un produit ou un commerçant"
          />
          <button type="submit" aria-label="Lancer la recherche">
            <Icon name="arrow" />
          </button>
        </form>
      </div>
      <img
        className="explorer-hero-photo wave-photo"
        src={heroPhoto}
        alt="Botte de carottes fraîches tendue sur un marché"
      />
    </section>
  )
}
