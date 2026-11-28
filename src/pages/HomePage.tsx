import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowButton, CoralBurst, LeafMark, PhotoPlaceholder } from '../components/figma/MakeUI'
import { Icon } from '../components/ui/Icon'
import { discountLabel, formatAr } from '../lib/format'
import { variantOf } from '../lib/makeVariants'
import type { Offer } from '../schemas/offer.schema'
import { listOffers } from '../services/offers.service'

const FILTERS = [
  { label: 'Tout', icon: 'filter', to: '/explorer' },
  { label: 'Boulangerie', icon: 'bread', to: '/explorer?category=BOULANGERIE' },
  { label: 'Fruits & légumes', icon: 'apple', to: '/explorer?category=FRUITS_ET_LEGUMES' },
  { label: 'Plats préparés', icon: 'carrot', to: '/explorer?category=PLATS_CUISINES' },
  { label: 'Épicerie', icon: 'tag', to: '/explorer?category=EPICERIE_SECHE' },
  { label: 'Produits frais', icon: 'milk', to: '/explorer?category=PRODUITS_LAITIERS' },
] as const

const STEPS = [
  { number: '1', icon: 'search', title: 'Explorez', text: 'Trouvez des offres\nprès de chez vous' },
  { number: '2', icon: 'calendar', title: 'Réservez', text: 'Réservez vos produits\nen quelques clics' },
  { number: '3', icon: 'bag', title: 'Récupérez', text: 'Retirez vos achats\nauprès du vendeur' },
  {
    number: '4',
    icon: 'heart',
    title: 'Savourez',
    text: 'Profitez de bons produits\nà petit prix !',
  },
] as const

const REVIEWS = [
  {
    initials: 'PR',
    name: 'Priya R.',
    quote: '« Enfin une appli qui donne une seconde vie aux aliments ! »',
  },
  { initials: 'RS', name: 'Rohan S.', quote: '« Des produits de qualité à prix réduit. Merci Tsinjo ! »' },
  { initials: 'MD', name: 'Meera D.', quote: '« Simple, utile et engagé. Je recommande à 100% ! »' },
] as const

/** Route `/` : accueil de la maquette, alimenté par `GET /offers`. */
export function HomePage() {
  const navigate = useNavigate()
  const [offers, setOffers] = useState<Offer[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    listOffers({ limit: 3 })
      .then((data) => {
        if (!active) return
        setOffers(data)
        setError(null)
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Offres indisponibles.')
      })
    return () => {
      active = false
    }
  }, [])

  const showHow = (): void => {
    document.getElementById('how')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="home-page">
      <section className="hero frame">
        <div className="hero-copy">
          <p className="hero-title">
            Le bon goût
            <br />
            de ne <em>rien</em>
            <br />
            <strong>gaspiller.</strong>
          </p>
          <p className="hero-subtitle">
            Des produits encore délicieux, à prix doux.
            <br />
            Une deuxième chance pour les bonnes choses.
          </p>
          <div className="hero-actions">
            <ArrowButton onClick={() => navigate('/explorer')}>Découvrir les offres</ArrowButton>
            <ArrowButton outline onClick={showHow}>
              Comment ça marche
            </ArrowButton>
          </div>
        </div>
        <div className="hero-visual">
          <PhotoPlaceholder
            label="Photo hero · produits frais et viennoiseries"
            variant="hero-photo"
          />
          <span className="hero-note">
            Consommer
            <br />
            autrement
          </span>
          <CoralBurst />
        </div>
      </section>

      <div className="promise-strip">
        <div className="frame">
          <Icon name="heart" className="tiny-leaf" /> Moins de gaspillage. Plus de bonnes choses.
          <LeafMark />
        </div>
      </div>

      <section className="offers section frame" id="offers">
        <div className="section-heading">
          <h2>
            À sauver aujourd’hui <LeafMark />
          </h2>
          <div className="filters" aria-label="Filtres de catégories">
            {FILTERS.map((filter, index) => (
              <Link key={filter.label} to={filter.to} className={index === 0 ? 'active' : ''}>
                <Icon name={filter.icon} /> {filter.label}
              </Link>
            ))}
          </div>
          <Link className="all-link" to="/explorer">
            Tout voir <Icon name="arrow" />
          </Link>
        </div>

        {error !== null && (
          <p role="alert" className="mt-4 font-semibold text-warn">
            {error}
          </p>
        )}

        <div className="offer-grid">
          {offers.map((offer) => (
            <Link className="offer-card" to={`/offers/${offer.id}`} key={offer.id}>
              <div className="offer-photo">
                <PhotoPlaceholder
                  label={`Photo · ${offer.title}`}
                  variant={variantOf(offer.category)}
                />
                {discountLabel(offer.discountPercentage) !== null && (
                  <span className="save-tag">{discountLabel(offer.discountPercentage)}</span>
                )}
              </div>
              <div className="offer-info">
                <div>
                  <h3>{offer.title}</h3>
                  <p>
                    <Icon name="pin" /> {offer.quartier ?? offer.address}
                  </p>
                </div>
                <div className="price">
                  <strong>{formatAr(offer.price)}</strong>
                  {offer.originalPrice !== null && offer.originalPrice > offer.price && (
                    <del>{formatAr(offer.originalPrice)}</del>
                  )}
                </div>
              </div>
            </Link>
          ))}
          <aside className="impact-card">
            <h3>
              Notre impact <LeafMark />
            </h3>
            <strong>12 T</strong>
            <span>de nourriture sauvée</span>
            <div className="impact-plant" aria-hidden="true">
              <i />
              <i />
              <i />
            </div>
          </aside>
        </div>
      </section>

      <section className="mission" id="impact">
        <div className="mission-photo">
          <PhotoPlaceholder label="Photo · commerçante locale" variant="woman" />
        </div>
        <div className="mission-copy">
          <h2>
            Ensemble contre
            <br />
            le <span>gaspillage alimentaire</span>
          </h2>
          <p>
            Tsinjo valorise les invendus et soutient une consommation
            <br />
            plus responsable, pour une société plus solidaire.
          </p>
          <ArrowButton>Découvrir notre mission</ArrowButton>
        </div>
        <div className="mission-benefits">
          <div>
            <b><Icon name="globe" /></b>
            <span>
              Agir pour
              <br />
              la planète
            </span>
          </div>
          <div>
            <b><Icon name="heart" /></b>
            <span>
              Soutenir
              <br />
              les communautés
            </span>
          </div>
          <div>
            <b><Icon name="star" /></b>
            <span>
              Faire des
              <br />
              économies
            </span>
          </div>
        </div>
      </section>

      <section className="how section frame" id="how">
        <div className="how-heading">
          <h2>
            Comment ça marche ? <LeafMark />
          </h2>
          <p>Une solution simple, rapide et impactante.</p>
        </div>
        <div className="steps">
          {STEPS.map((step, index) => (
            <div className="step-wrap" key={step.number}>
              <article className="step">
                <span className="step-number">{step.number}</span>
                <span className="step-icon">
                  <Icon name={step.icon} />
                </span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
              {index < STEPS.length - 1 && (
                <span className="step-arrow" aria-hidden="true">
                  <Icon name="arrow" />
                </span>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="social-proof section frame">
        <h2>Ils en parlent mieux que nous</h2>
        <div className="review-layout">
          <div className="reviews">
            {REVIEWS.map((review) => (
              <article className="review-card" key={review.name}>
                <div className="avatar">{review.initials}</div>
                <div>
                  <p>{review.quote}</p>
                  <strong>{review.name}</strong>
                  <span className="stars">
                    {Array.from({ length: 5 }, (_, index) => (
                      <Icon name="star" key={index} />
                    ))}
                  </span>
                </div>
              </article>
            ))}
          </div>
          <aside className="download-card">
            <div>
              <h3>
                Rejoignez la communauté
                <br />
                Tsinjo !
              </h3>
              <p>
                Ensemble, réduisons le gaspillage
                <br />
                alimentaire en Inde.
              </p>
              <ArrowButton>Télécharger l’app</ArrowButton>
            </div>
            <div className="phone">
              <span>tsinjo</span>
              <LeafMark />
            </div>
          </aside>
        </div>
      </section>
    </div>
  )
}
