import type { Offer } from '../../../schemas/offer.schema'
import { Button } from '../../ui/Button'
import { Icon } from '../../ui/Icon'
import { HomeOfferCard } from './HomeOfferCard'

interface HomeOffersProps {
  offers: Offer[] | null
  error: string | null
}

/** « Nos offres » : accroche éditoriale à gauche, trois offres réelles à droite. */
export function HomeOffers({ offers, error }: HomeOffersProps) {
  return (
    <section className="home-offers frame" id="offers" aria-labelledby="home-offers-title">
      <div className="home-intro">
        <span className="eyebrow">Nos offres</span>
        <h2 id="home-offers-title">Des produits frais à prix solidaires</h2>
        <p>Faites de bonnes affaires tout en agissant pour la planète.</p>
        <Button to="/explorer">
          Voir toutes les offres <Icon name="arrow" />
        </Button>
      </div>

      <div className="home-offer-list">
        {error !== null && (
          <p role="alert" className="home-offer-empty">
            {error}
          </p>
        )}
        {offers === null && error === null && (
          <p className="home-offer-empty" aria-live="polite">
            Chargement des offres…
          </p>
        )}
        {offers !== null && offers.length === 0 && (
          <p className="home-offer-empty">Aucune offre disponible pour le moment.</p>
        )}
        {offers?.slice(0, 3).map((offer) => <HomeOfferCard offer={offer} key={offer.id} />)}
      </div>
    </section>
  )
}
