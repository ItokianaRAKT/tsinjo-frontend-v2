import mangoPhoto from '../../../assets/images/home_impact_mango.jpg'
import type { Offer } from '../../../schemas/offer.schema'

/** Chiffres réels calculés sur les offres actives renvoyées par l'API. */
function statsOf(offers: Offer[]) {
  return [
    { value: offers.length, label: 'offres disponibles' },
    {
      value: offers.reduce((total, offer) => total + offer.quantityAvailable, 0),
      label: 'paniers à sauver',
    },
    {
      value: new Set(offers.map((offer) => offer.merchantId ?? offer.creatorId)).size,
      label: 'commerçants et voisins',
    },
  ]
}

/** Bandeau vert d'impact : photo, trois chiffres, signature manuscrite. */
export function HomeImpact({ offers }: { offers: Offer[] | null }) {
  if (offers === null || offers.length === 0) return null
  return (
    <section className="home-impact frame" aria-label="Tsinjo en chiffres">
      <img src={mangoPhoto} alt="" className="home-impact-photo" />
      <dl className="home-impact-stats">
        {statsOf(offers).map((stat) => (
          <div key={stat.label}>
            <dt>{stat.label}</dt>
            <dd>{stat.value.toLocaleString('fr-FR')}</dd>
          </div>
        ))}
      </dl>
      <p className="home-impact-sign">
        Ensemble,
        <br />
        faisons la différence.
      </p>
    </section>
  )
}
