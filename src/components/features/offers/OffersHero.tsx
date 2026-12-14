import heroPhoto from '../../../assets/images/offers_hero_crate.jpg'
import { LeafMark } from '../../figma/MakeUI'
import { Button } from '../../ui/Button'
import { Icon } from '../../ui/Icon'

/** Hero « Mes offres » : accroche, bouton de publication (modale), photo organique. */
export function OffersHero({ onPublish }: { onPublish?: () => void }) {
  return (
    <section className="offers-hero">
      <div className="offers-hero-copy frame">
        <span className="eyebrow">Mes offres</span>
        <h1>
          Mes offres, mon <em>impact</em>
          <LeafMark />
        </h1>
        <p>Gérez vos produits en ligne et suivez leurs réservations.</p>
        {onPublish !== undefined && (
          <Button onClick={onPublish}>
            Publier une offre <Icon name="arrow" />
          </Button>
        )}
      </div>
      <img
        className="offers-hero-photo wave-photo"
        src={heroPhoto}
        alt="Cagette de tomates et de salades tenue par un commerçant"
      />
    </section>
  )
}
