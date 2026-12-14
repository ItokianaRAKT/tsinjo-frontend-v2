import { Button } from '../../ui/Button'
import { Icon } from '../../ui/Icon'

const STEPS = [
  { icon: 'search', title: 'Explorez', text: 'Parcourez les offres près de chez vous.' },
  { icon: 'calendar', title: 'Réservez', text: 'Choisissez vos produits et réservez-les.' },
  { icon: 'bag', title: 'Profitez', text: 'Récupérez vos produits et faites une bonne action !' },
] as const

/** « Comment ça marche ? » : accroche à gauche, trois étapes numérotées reliées par un filet. */
export function HomeHowItWorks() {
  return (
    <section className="home-how frame" id="how" aria-labelledby="home-how-title">
      <div className="home-intro">
        <span className="eyebrow">Comment ça marche ?</span>
        <h2 id="home-how-title">Simple et accessible à tous</h2>
        <p>En quelques clics, trouvez, réservez et profitez d’offres locales.</p>
        <Button to="/explorer">
          Commencer à explorer <Icon name="arrow" />
        </Button>
      </div>
      <ol className="home-steps">
        {STEPS.map((step) => (
          <li key={step.title}>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
            <span className="home-step-icon">
              <Icon name={step.icon} />
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}
