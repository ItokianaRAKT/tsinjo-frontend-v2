import heroPhoto from '../../../assets/images/home_hero_crate.jpg'
import { LeafMark } from '../../figma/MakeUI'
import { Button } from '../../ui/Button'
import { Icon } from '../../ui/Icon'

/** Hero de l'accueil : titre éditorial à gauche, photo à bord organique à droite. */
export function HomeHero() {
  return (
    <section className="home-hero">
      <div className="home-hero-copy frame">
        <h1 className="hero-title">
          Moins de gaspillage, plus de <em>partage</em>.
          <LeafMark />
        </h1>
        <p>
          Tsinjo connecte les commerces qui ont des surplus alimentaires avec une communauté qui
          en a besoin.
        </p>
        <div className="home-hero-actions">
          <Button to="/explorer">
            Découvrir les offres <Icon name="arrow" />
          </Button>
          <a className="home-text-link" href="#how">
            En savoir plus
          </a>
        </div>
      </div>
      <img
        className="home-hero-photo wave-photo"
        src={heroPhoto}
        alt="Cagette de légumes frais portée par un commerçant"
      />
    </section>
  )
}
