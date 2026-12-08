import type { ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuthStore } from '../../store'
import { Icon } from '../ui/Icon'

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
      <Icon name="arrow" />
    </button>
  )
}

export function PhotoPlaceholder({
  label,
  variant = '',
  image,
}: {
  label: string
  variant?: string
  image?: string
}) {
  if (image !== undefined) {
    return <img className={`photo-placeholder ${variant}`} src={image} alt={label} />
  }
  return <div className={`photo-placeholder ${variant}`} role="img" aria-label={label} />
}

export function ProfileAvatar() {
  const loggedIn = useAuthStore((state) => state.user !== null)
  return (
    <Link
      to={loggedIn ? '/profile' : '/login'}
      className="profile-avatar"
      aria-label={loggedIn ? 'Ouvrir mon profil' : 'Se connecter'}
    >
      {loggedIn ? (
        <img src="/assets/profile-avatar.jpg" alt="Profil utilisateur" />
      ) : (
        <Icon name="user" className="profile-icon" />
      )}
    </Link>
  )
}

/** Barre d'onglets fixe qui remplace la navigation masquée sur mobile. */
export function MobileTabBar() {
  const tabClass = ({ isActive }: { isActive: boolean }) =>
    `mobile-tab ${isActive ? 'mobile-tab--active' : ''}`
  return (
    <nav className="mobile-tabbar" aria-label="Navigation mobile">
      <NavLink to="/explorer" className={tabClass}>
        <Icon name="search" /> Explorer
      </NavLink>
      <NavLink to="/reservations" className={tabClass}>
        <Icon name="calendar" /> Réservations
      </NavLink>
      <NavLink to="/merchant" className={tabClass}>
        <Icon name="bag" /> Mes produits
      </NavLink>
    </nav>
  )
}

export function MakeHeader({ className = '' }: { className?: string }) {
  const navClass = ({ isActive }: { isActive: boolean }) => (isActive ? 'nav-active' : '')
  return (
    <>
      <header className={`header ${className}`}>
        <div className="header-inner">
          <MakeLogo />
          <nav aria-label="Navigation principale">
            <NavLink to="/" end className={navClass}>
              Accueil
            </NavLink>
            <NavLink to="/explorer" className={navClass}>
              Explorer
            </NavLink>
            <NavLink to="/reservations" className={navClass}>
              Réservation
            </NavLink>
            <NavLink to="/merchant" className={navClass}>
              Mes produits
            </NavLink>
          </nav>
          <ProfileAvatar />
        </div>
      </header>
      <MobileTabBar />
    </>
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
        <Icon name="back" /> {backLabel}
      </Link>
      <h1>
        {title} <LeafMark />
      </h1>
      {description !== undefined && <p>{description}</p>}
      {children}
    </header>
  )
}

export function MakeFooter() {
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
