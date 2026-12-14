import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import photo from '../../../assets/images/auth_market_crate.jpg'
import { MakeLogo } from '../../figma/MakeUI'
import { Icon } from '../../ui/Icon'

interface AuthShellProps {
  title: string
  description: string
  children: ReactNode
}

const VALUES = ['Moins de gaspillage', 'Plus de solidarité', 'Une consommation plus responsable'] as const

/** Gabarit plein écran des écrans d'authentification (design/connection.png). */
export function AuthShell({ title, description, children }: AuthShellProps) {
  return (
    <div className="auth-shell">
      <aside className="auth-visual">
        <img src={photo} alt="" />
        <MakeLogo inverse />
        <div className="auth-visual-copy">
          <p className="auth-visual-title">
            Ensemble, <em>réduisons le gaspillage alimentaire.</em>
          </p>
          <p>Des produits frais, une communauté engagée, un impact positif.</p>
        </div>
        <ul className="auth-values">
          {VALUES.map((value) => (
            <li key={value}>{value}</li>
          ))}
        </ul>
      </aside>

      <section className="auth-panel">
        <Link to="/" className="auth-back">
          <Icon name="back" /> Retour à l’accueil
        </Link>
        <div className="auth-card">
          <header>
            <h1>{title}</h1>
            <p>{description}</p>
          </header>
          {children}
        </div>
      </section>
    </div>
  )
}
