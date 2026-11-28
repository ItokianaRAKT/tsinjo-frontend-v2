import type { FormEvent, ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuthStore } from '../../store'

/** Marque feuille commune aux écrans issus de la maquette Figma Make. */
export function LeafMark() {
  return (
    <span className="leaf-mark" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  )
}

export function MakeLogo({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link
      to="/"
      className={`logo ${inverse ? 'logo--inverse' : ''}`}
      aria-label="Tsinjo, accueil"
    >
      <span>t</span>sinjo
      <LeafMark />
    </Link>
  )
}

interface ArrowButtonProps {
  children: ReactNode
  outline?: boolean
  onClick?: () => void
}

export function ArrowButton({ children, outline = false, onClick }: ArrowButtonProps) {
  return (
    <button type="button" className={`button ${outline ? 'button--outline' : ''}`} onClick={onClick}>
      <span>{children}</span>
      <span aria-hidden="true">→</span>
    </button>
  )
}

export function CoralBurst() {
  return (
    <div className="coral-burst" aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
    </div>
  )
}

export function PhotoPlaceholder({ label, variant = '' }: { label: string; variant?: string }) {
  return (
    <div
      className={`photo-placeholder ${variant}`}
      role="img"
      aria-label={`Emplacement photo : ${label}`}
    >
      <span className="placeholder-label">{label}</span>
    </div>
  )
}

export function ProfileAvatar() {
  const loggedIn = useAuthStore((state) => state.user !== null)
  return (
    <Link
      to={loggedIn ? '/profile' : '/login'}
      className="profile-avatar"
      aria-label={loggedIn ? 'Ouvrir mon profil' : 'Se connecter'}
    >
      <img src="/assets/profile-avatar.jpg" alt="Profil utilisateur" />
    </Link>
  )
}

export function MakeHeader({ className = '' }: { className?: string }) {
  const navClass = ({ isActive }: { isActive: boolean }) => (isActive ? 'nav-active' : '')
  return (
    <header className={`header frame ${className}`}>
      <MakeLogo />
      <nav aria-label="Navigation principale">
        <NavLink to="/explorer" className={navClass}>
          Explorer
        </NavLink>
        <NavLink to="/reservations" className={navClass}>
          Réservation
        </NavLink>
        <NavLink to="/merchant" className={navClass}>
          Espace commerçant
        </NavLink>
      </nav>
      <ProfileAvatar />
    </header>
  )
}

interface PageHeadProps {
  backTo: string
  backLabel: string
  title: ReactNode
  description?: string
  children?: ReactNode
}

/** En-tête des écrans secondaires, dans le même langage que les quatre écrans Make. */
export function PageHead({ backTo, backLabel, title, description, children }: PageHeadProps) {
  return (
    <header className="page-head frame">
      <Link className="back-link" to={backTo}>
        ← {backLabel}
      </Link>
      <h1>
        {title} <LeafMark />
      </h1>
      {description !== undefined && <p>{description}</p>}
      {children}
    </header>
  )
}

export function MerchantTopbar() {
  return (
    <header className="merchant-topbar frame">
      <button className="notification-button" type="button" aria-label="Notifications">
        ♧<i />
      </button>
      <ProfileAvatar />
      <button className="profile-chevron" type="button" aria-label="Menu du profil">
        ⌄
      </button>
    </header>
  )
}

export function MakeFooter() {
  const subscribe = (event: FormEvent<HTMLFormElement>): void => event.preventDefault()

  return (
    <footer>
      <div className="footer-wave frame">
        <div className="footer-brand">
          <MakeLogo inverse />
          <p>
            Moins de gaspillage.
            <br />
            Plus de bonnes choses.
          </p>
        </div>
        <div className="footer-links">
          <h3>Liens utiles</h3>
          <Link to="/explorer">Découvrir</Link>
          <Link to="/#how">Comment ça marche</Link>
          <Link to="/#impact">Notre impact</Link>
          <Link to="/">FAQ</Link>
        </div>
        <div className="footer-links">
          <h3>Suivez-nous</h3>
          <div className="socials">
            <span>◎</span>
            <span>f</span>
            <span>▶</span>
            <span>in</span>
          </div>
        </div>
        <div className="newsletter">
          <h3>Restez informé</h3>
          <p>Recevez nos actualités et nos bons plans.</p>
          <form onSubmit={subscribe}>
            <label>
              <input type="email" placeholder="Votre email" aria-label="Votre email" />
              <button type="submit" aria-label="S'inscrire">
                →
              </button>
            </label>
          </form>
        </div>
      </div>
      <div className="legal frame">
        <span>© 2025 Tsinjo. Tous droits réservés.</span>
        <span>
          Mentions légales | Politique de confidentialité | Conditions d’utilisation
        </span>
      </div>
      <div className="footer-plant" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
    </footer>
  )
}
